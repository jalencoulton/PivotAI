import Anthropic from '@anthropic-ai/sdk';

// -------------------------------------------------------------
// Model configuration. Override with env vars without code changes.
// -------------------------------------------------------------
export const MODELS = {
  // Deep reasoning work: pivot analysis, ATS optimizer, resume generation, parsing
  primary: process.env.CLAUDE_MODEL_PRIMARY || 'claude-sonnet-5-5',
  // Fast, cheap conversational work: career coach chat first attempt
  fast: process.env.CLAUDE_MODEL_FAST || 'claude-haiku-5-5',
};

export type Effort = 'low' | 'medium' | 'high';

// JSON Schema type names. Kept as a `Type` object so the existing schema
// literals (Type.OBJECT, Type.STRING, ...) read the same as before.
export const Type = {
  OBJECT: 'object',
  STRING: 'string',
  INTEGER: 'integer',
  NUMBER: 'number',
  BOOLEAN: 'boolean',
  ARRAY: 'array',
} as const;

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface Attachment {
  base64Data: string;
  mimeType: string;
}

export interface GenerateOptions {
  model?: string;
  system?: string;
  /** Single user prompt. Ignored when `messages` is given. */
  prompt?: string;
  /** Full conversation, oldest first. Must end with a user turn. */
  messages?: ChatTurn[];
  /** PDF or image to send alongside the prompt. */
  attachment?: Attachment;
  /** Reasoning depth. Maps from Gemini thinkingLevel. Omit for no extended thinking. */
  effort?: Effort;
  /** JSON schema; when set, Claude is constrained to return matching JSON. */
  schema?: Record<string, unknown>;
  /** Enable the server-side web search tool (replaces Gemini googleSearch). */
  webSearch?: boolean | { maxUses?: number };
  maxTokens?: number;
}

export interface GenerateResult {
  text: string;
  stopReason: string | null;
}

let client: Anthropic | null = null;

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function getClient(): Anthropic {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error('ANTHROPIC_API_KEY is not configured on the server');
  }
  if (!client) {
    // The SDK retries 408/409/429/5xx/529 and connection errors with backoff.
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, maxRetries: 3 });
  }
  return client;
}

/**
 * Structured outputs require every object to declare additionalProperties: false.
 * The original Gemini schemas did not, so add it recursively.
 */
function toStrictSchema(node: any): any {
  if (Array.isArray(node)) return node.map(toStrictSchema);
  if (!node || typeof node !== 'object') return node;
  const out: any = {};
  for (const [k, v] of Object.entries(node)) {
    out[k] = k === 'properties'
      ? Object.fromEntries(Object.entries(v as object).map(([pk, pv]) => [pk, toStrictSchema(pv)]))
      : toStrictSchema(v);
  }
  if (out.type === 'object' && out.additionalProperties === undefined) {
    out.additionalProperties = false;
  }
  return out;
}

const IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/gif', 'image/webp']);

export function isSupportedAttachment(mimeType: string): boolean {
  return mimeType === 'application/pdf' || IMAGE_TYPES.has(mimeType);
}

function buildMessages(opts: GenerateOptions): Anthropic.MessageParam[] {
  if (opts.messages && opts.messages.length > 0) {
    return opts.messages.map((m) => ({ role: m.role, content: m.content }));
  }
  const content: Anthropic.ContentBlockParam[] = [];
  if (opts.attachment) {
    const { base64Data, mimeType } = opts.attachment;
    if (mimeType === 'application/pdf') {
      content.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64Data } });
    } else {
      content.push({
        type: 'image',
        source: { type: 'base64', media_type: mimeType as 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp', data: base64Data },
      });
    }
  }
  content.push({ type: 'text', text: opts.prompt || '' });
  return [{ role: 'user', content }];
}

/** Text Claude wrote after its last tool activity: the final answer, not search narration. */
function finalText(blocks: Anthropic.ContentBlock[]): string {
  let lastNonText = -1;
  blocks.forEach((b, i) => {
    if (b.type !== 'text' && b.type !== 'thinking' && b.type !== 'redacted_thinking') lastNonText = i;
  });
  const after = blocks.slice(lastNonText + 1).filter((b): b is Anthropic.TextBlock => b.type === 'text');
  const pick = after.length > 0 ? after : blocks.filter((b): b is Anthropic.TextBlock => b.type === 'text');
  return pick.map((b) => b.text).join('').trim();
}

/**
 * One call into Claude. Streams under the hood so long, high-effort requests
 * (for example the full ATS rewrite) never hit the non-streaming timeout.
 */
export async function generate(opts: GenerateOptions): Promise<GenerateResult> {
  const anthropic = getClient();

  const params: Anthropic.MessageCreateParamsNonStreaming = {
    model: opts.model || MODELS.primary,
    max_tokens: opts.maxTokens ?? (opts.effort === 'high' ? 32000 : opts.effort === 'medium' ? 16000 : 4096),
    messages: buildMessages(opts),
  };

  if (opts.system) {
    // Cache the system prompt; the long instruction blocks are identical across requests.
    params.system = [{ type: 'text', text: opts.system, cache_control: { type: 'ephemeral' } }];
  }

  const outputConfig: Anthropic.OutputConfig = {};
  if (opts.effort) {
    params.thinking = { type: 'adaptive' };
    outputConfig.effort = opts.effort;
  }
  if (opts.schema) {
    outputConfig.format = { type: 'json_schema', schema: toStrictSchema(opts.schema) };
  }
  if (Object.keys(outputConfig).length > 0) params.output_config = outputConfig;

  if (opts.webSearch) {
    const maxUses = typeof opts.webSearch === 'object' && opts.webSearch.maxUses ? opts.webSearch.maxUses : 5;
    params.tools = [{ type: 'web_search_20260318', name: 'web_search', max_uses: maxUses }];
  }

  // Web search turns can pause; continue them until Claude finishes (bounded).
  let message = await anthropic.messages.stream(params).finalMessage();
  const allBlocks: Anthropic.ContentBlock[] = [...message.content];
  for (let i = 0; i < 3 && message.stop_reason === 'pause_turn'; i++) {
    params.messages = [...params.messages, { role: 'assistant', content: message.content }];
    message = await anthropic.messages.stream(params).finalMessage();
    allBlocks.push(...message.content);
  }

  if (message.stop_reason === 'refusal') {
    const err: any = new Error('Claude declined to complete this request.');
    err.status = 422;
    throw err;
  }

  return { text: finalText(allBlocks), stopReason: message.stop_reason };
}

/**
 * Normalizes chat history from the frontend (roles 'user' | 'model') into
 * strictly alternating Claude turns that start with 'user', then appends the
 * new user message.
 */
export function buildChatTurns(history: unknown, newMessage: string): ChatTurn[] {
  const raw = Array.isArray(history)
    ? history.filter(
        (m: any) => m && !m.isError && (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim()
      )
    : [];
  const turns: ChatTurn[] = [];
  for (const m of raw as any[]) {
    const role: ChatTurn['role'] = m.role === 'model' ? 'assistant' : 'user';
    if (turns.length === 0 && role !== 'user') continue;
    if (turns.length > 0 && turns[turns.length - 1].role === role) continue;
    turns.push({ role, content: m.text });
  }
  if (turns.length > 0 && turns[turns.length - 1].role === 'user') turns.pop();
  turns.push({ role: 'user', content: newMessage });
  return turns;
}

export function parseModelError(err: any): { status: number; message: string } {
  const status: number | undefined = typeof err?.status === 'number' ? err.status : undefined;
  const apiMessage: string = err?.error?.error?.message || err?.message || 'Unknown Claude API error';
  const raw = String(apiMessage);
  console.error(`[PivotAI Engine] Claude API error${status ? ` ${status}` : ''}: ${raw.slice(0, 300)}`);

  if (/credit balance|billing/i.test(raw)) {
    return { status: 402, message: 'The Anthropic API account is out of credits. Add credits in the Anthropic Console (Plans & Billing).' };
  }
  if (status === 429) {
    return { status: 429, message: 'Claude API rate limit reached temporarily. Please wait a few seconds and try again.' };
  }
  if (status === 529) {
    return { status: 503, message: 'Claude is temporarily overloaded. Please try again in a moment.' };
  }
  if (status === 401 || status === 403) {
    return { status: 403, message: 'Claude API authentication failed. Please check ANTHROPIC_API_KEY on the server.' };
  }
  if (status === 404) {
    return { status: 502, message: `Configured Claude model is unavailable: ${raw.slice(0, 200)}` };
  }
  if (/ANTHROPIC_API_KEY is not configured/.test(raw)) {
    return { status: 503, message: raw };
  }
  return {
    status: status && status >= 400 && status < 600 ? status : 502,
    message: raw.slice(0, 300),
  };
}
