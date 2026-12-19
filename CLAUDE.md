# PivotAI

An AI-powered career transition platform. It serves two segments:
1. **Individual job seekers.** The focus is mid-to-senior professionals and career changers.
2. **Companies that need offboarding or outplacement services** (B2B, not built yet).

The product's edge is precision. Huntr and similar tools are mass-market and high-volume. PivotAI aims to be trusted by specialist audiences: experienced hiring managers, recruiters at top firms, and HR professionals. These people spot overclaiming or generic positioning immediately.

## The credibility bar (most important rule)

Every AI output has to survive scrutiny from an experienced hiring manager. That means:
- **No vocabulary overclaiming.** Never use field-specific terms of art that imply work the candidate never did. Examples: "candidate development" or "market mapping" for someone who never did recruiting work.
- **No inflated titles.** Headline titles and summaries must not imply functions the candidate never performed.
- **Only facts from the candidate's input.** Never invent employers, dates, metrics, or skills. If a metric is missing, flag it instead of fabricating it.
- **Credibility checks stay in.** The resume optimizer (v4) has a vocabulary risk pre-step, a vocabulary overclaim audit, and credibility checks in the bullet change log. Do not weaken or remove these when editing prompts or schemas.

When you change a prompt, check it against this bar, not just against "does it produce good-looking output."

## Stack

- **Frontend:** React 19, Vite, Tailwind v4, TypeScript.
  - `src/App.tsx` is large (about 6k lines) and holds most of the UI.
  - Shared components are in `src/components/`.
- **Server:** Express in `server.ts`, run with `tsx`. It serves the Vite app and every `/api/*` route.
- **AI:** Anthropic Claude API, through `claude.ts`.
- **Auth and data:** Firebase (Auth and Firestore), configured in `src/services/firebase.ts` and `firebase-applet-config.json`. Security rules are in `firestore.rules`.

## Commands

- `npm run dev`: dev server on http://localhost:3000, with Vite middleware.
- `npm run lint`: runs `tsc --noEmit`. Run this after every change.
- `npm run build`: production build into `dist/`.
- `npm start`: serves the production build.

Run `npm run lint` and `npm run build` before calling a change done.

## AI layer

Every model call goes through `generate()` in `claude.ts`. Never call the Anthropic SDK directly from a route, and never from the browser.

Options for `generate()`:

| Option | What it does |
| --- | --- |
| `system` | System prompt. Cached automatically, so keep it byte-identical across requests: no interpolated variables. |
| `prompt` or `messages` | A single turn, or full chat history. Use `buildChatTurns(history, message)` to convert frontend `{role: 'user' or 'model', text}` arrays. |
| `schema` | JSON schema. Claude is constrained to output valid matching JSON. Write schemas with the `Type.*` constants; `additionalProperties: false` is added automatically. |
| `effort` | `'low'`, `'medium'` or `'high'`. Turns on adaptive thinking. Use `high` for the resume optimizer, pivot analysis and resume parsing. |
| `webSearch` | Server-side web search. Use it only where live market data matters: pivot analysis, new roles, hiring-company verification, LinkedIn lookup. Routes that use it return prose with JSON inside, parsed with `extractJson()`, because they do not use `schema`. |
| `attachment` | A PDF or image (png, jpeg, gif or webp) as base64. |

Other details:
- **Models:** `MODELS.primary` (Sonnet 5.5) and `MODELS.fast` (Haiku 5.5). Override them with the `CLAUDE_MODEL_PRIMARY` and `CLAUDE_MODEL_FAST` env vars.
- **Errors:** map them with `parseModelError(err)` and return its status and message.
- **Retries:** the SDK retries 429, 5xx and overloaded errors. Do not add your own retry loops.
- **TTS:** Claude has no speech model. `/api/ai/tts` returns `speechText` and the browser speaks it with the Web Speech API. A future TTS provider would return `audioData` (base64 WAV) from that route, and the frontend already plays it.

### Where prompts live

- The live system prompts are constants in `server.ts`: `PARSE_RESUME_SYSTEM_INSTRUCTION`, `PIVOT_SYSTEM_INSTRUCTION`, `ATS_OPTIMIZER_SYSTEM_INSTRUCTION` and `GENERATE_RESUME_SYSTEM_INSTRUCTION`.
- The interview chat and career coach build their system prompts inline in their routes.
- `src/services/careerService.ts` also defines prompt constants with similar names. **They are unused leftovers.** Do not edit them thinking they change behavior. Delete them once you've confirmed nothing references them.
- Planned refactor: move the live prompts into versioned files under `/prompts`. Treat prompts as product source code: change them on purpose, and note what changed and why.

## Routes (`server.ts`)

| Route | Purpose |
| --- | --- |
| `extract-document` | Text from a PDF or image resume. Tries pdfjs first, then Claude. |
| `parse-resume` | Structured profile from resume text. |
| `scrape-linkedin` | Public profile lookup. Returns `found: false` rather than guessing. |
| `analyze-pivot` | Main AI-disruption pivot analysis, with 5 roles. |
| `more-roles` | Additional roles. |
| `coach-chat` | Career coach chat. |
| `optimize-ats` | The six-phase resume optimizer (v4). Runs as two calls (phases 1 to 3, then 4 to 6) because one schema for all six phases is too large for structured outputs. |
| `generate-resume` | Tailored resume content. |
| `skills-gap` | Skills gap analysis. |
| `jd-intelligence` | Job description signals. |
| `interview-question` | Generates a question. |
| `interview-feedback` | Scores an answer. |
| `interview-chat` | Interview simulator. PRACTICE mode adds `[COACH]` blocks; REAL mode stays in character. |
| `tts` | Speakable text for the browser voice. |

All routes are under `/api/ai/`. The frontend calls them from `src/services/careerService.ts` and `src/services/linkedinService.ts`.

## Conventions

- **No em dashes or en dashes** in any user-facing AI output or UI copy. Several prompts already enforce this; keep it.
- **Secrets** go in `.env.local`, which is gitignored. `.env.example` documents every variable. Never commit keys.
- **Scope:** keep changes surgical. `App.tsx` is large, so edit specific sections instead of rewriting them.
- **Salaries** come from `calculateAccurateSalaryAndLevel()` in `server.ts`, not from the model. Keep it that way so compensation figures stay consistent.

## Working style with Jalen

- **Production-ready output.** Give finished, copy-paste-ready code and prompt files, not scaffolding or tutorials.
- **Be brief.** Explain only what's needed to review the change.
- **Split multi-part problems** into separate pieces instead of mixing them.
- **Keep two kinds of work apart:**
  - **Positioning:** what makes PivotAI different from competitors.
  - **Presentation:** concrete case stories that make the value easy to see.
- **Match his feedback.** It tends to be specific and focused on credibility, so respond at that same level of precision.

## Not built yet

- B2B outplacement tier.
- Payments. `aiConfig.ts` has tier and usage-cap settings, but nothing enforces them on the server yet.
- Moving prompts into `/prompts`.
- Rate limiting on `/api/ai/*`. Add it before any public launch, because every request costs API money.
