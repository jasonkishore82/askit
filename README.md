# askit

> All work in this repo follows [NO_AI_SLOP.md](NO_AI_SLOP.md).

A RAG portfolio app: upload documents and ask questions about them.

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Demo login (local testing only)

| Field    | Value      |
| -------- | ---------- |
| Username | `jack`     |
| Password | `jack@123` |

These are hardcoded in `lib/demoAuth.js` and end up in the browser bundle,
so replace them with real authentication before deploying anywhere.

## Pages

| Page | Path |
| --- | --- |
| Sign in | `/` |
| Chat | `/workspace/` |
| Knowledge base | `/workspace/knowledge/` |
| Settings | `/workspace/settings/` |

The app runs without a backend: projects, documents and chats are stored in the
browser. Chat answers come from OpenRouter, called from the browser with the
API key entered in Settings, which stays in that browser. Never put a key in an
env file or the repo: the site is static, so anything built in is public.
Answers can be read aloud with Pocket TTS, which runs in the browser
(`public/tts/`, copied from the Zpeak repo; model weights by Kyutai, CC BY 4.0). See `docs/ARCHITECTURE.md` for the data layer and `docs/PHASES.md`
for the backend wiring order.

## Environment

Copy `.env.example` to `.env.local` and fill in your OpenRouter values.
`.env.local` is ignored by git.

## Build

```bash
npm run build
```

This makes a static site in `out/`. Every push to `dev_jason` publishes it to
https://jasonkishore82.github.io/askit/ through `.github/workflows/pages.yml`.
