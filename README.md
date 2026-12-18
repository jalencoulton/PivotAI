# PivotAI

AI-powered career transition platform for navigating AI disruption and finding your next role. React + Vite frontend, Express server (`server.ts`), Claude API for all model calls.

## Run locally

**Prerequisites:** Node.js 20+

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env.local` (or `.env`) and set `ANTHROPIC_API_KEY`.
3. Start the app: `npm run dev`, then open http://localhost:3000

## How the AI layer works

- Every model call runs on the server through `claude.ts`. The API key never reaches the browser.
- Frontend services call `/api/ai/*` routes in `server.ts`.
- `claude.ts` handles:
  - **Structured JSON** via Claude structured outputs (`schema` option), so routes get schema-valid JSON.
  - **Reasoning depth** via adaptive thinking and an `effort` level (`low`, `medium`, `high`).
  - **Live research** via Claude's server-side web search tool (`webSearch` option) for pivot analysis, new roles, hiring-company verification, and LinkedIn lookups.
  - **PDF and image resumes** sent natively as document or image blocks.
  - **Chat history** normalized into alternating user/assistant turns.
  - **Retries** for rate limits, overload, and network errors (built into the Anthropic SDK).
- Models are set in `claude.ts` (`MODELS`) and can be overridden with `CLAUDE_MODEL_PRIMARY` and `CLAUDE_MODEL_FAST`.

## Voice in the interview coach

Claude has no text-to-speech model. `/api/ai/tts` returns cleaned, speakable text and the browser reads it with the Web Speech API, tuned per interviewer persona. To add premium voices later, plug a TTS provider into that route and return `audioData` (base64 WAV); the frontend already plays it when present.

## Production

```
npm run build
npm start
```

Set `ANTHROPIC_API_KEY` in your host's environment variables. Firebase config lives in `firebase-applet-config.json`.
