# askit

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
| Name     | `Jack`     |
| Username | `jack`     |
| Password | `jack@123` |

These are hardcoded in `lib/demoAuth.js` and end up in the browser bundle,
so replace them with real authentication before deploying anywhere.

## Environment

Copy `.env.example` to `.env.local` and fill in your OpenRouter values.
`.env.local` is ignored by git.

## Build

```bash
npm run build
```

This makes a static site in `out/`, ready for GitHub Pages or Cloudflare Pages.
