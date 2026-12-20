# Architecture

## Stack

- Next.js App Router, plain JavaScript, static export (`output: "export"`), so
  the whole app is static files on GitHub Pages or Cloudflare Pages.
- No UI library. Tokens and shared primitives in `app/globals.css`; component
  styles in CSS modules.
- `NEXT_PUBLIC_BASE_PATH` sets the base path (`/askit` on GitHub Pages, empty
  locally).

## Routes

| Path | File | Purpose |
| --- | --- | --- |
| `/` | `app/page.js` | Sign in |
| `/workspace/` | `app/workspace/page.js` | Chat with the active project's assistant |
| `/workspace/knowledge/` | `app/workspace/knowledge/page.js` | Knowledge base of the active project |
| `/workspace/settings/` | `app/workspace/settings/page.js` | API key, models, voice, retrieval, data on this device |

Everything under `/workspace/` is wrapped by `components/AppShell.js`, which
checks the session, provides data and renders the sidebar (new chat, links,
projects, recent chats, settings, account).

The active project and conversation live in app state, not the URL, because a static export
can't pre-render routes for projects that only exist at runtime.

## Data layer (`lib/data/`)

| File | Role |
| --- | --- |
| `constants.js` | Statuses, accepted file types, size limit, default settings |
| `state.js` | Pure functions: `(state, input) => nextState` for every change |
| `localStore.js` | Loads and saves state in `localStorage` (`askit.state`, versioned) |
| `documentText.js` | Keeps the text of TXT and MD documents in IndexedDB (`askit.documents`); too big for `localStorage` |
| `DataProvider.js` | React context; the only API components use (`useData()`, `useActiveProject()`) |

### State shape

```js
{
  version: 1,
  projects: [{ id, name, createdAt }],
  activeProjectId,
  activeConversationId,
  documents: [{ id, projectId, name, size, addedAt, status, hasText }],
  conversations: [{ id, projectId, scope /* project id or "all" */, title, createdAt, updatedAt,
                   messages: [{ id, role: "user" | "assistant" | "notice" | "attachment", text, createdAt,
                                pending?, error?, stopped?, model?, sources?,
                                files?, status?, suggestedProjectId?, addedToProjectId? }] }],
  settings: { apiKey, chatModel, embeddingModel, chunkSize, chunkOverlap, topK,
              voice, voiceReplies },
}
```

### Connecting a backend

Components never change. Swap the bodies of the actions in `DataProvider.js`:

1. Load initial state from the API instead of `loadState()`.
2. Make each action call the API, then apply the matching `state.js` function
   to the response (or refetch).
3. Keep `state.js` as the single definition of how the client state changes.

## Chat and voice

| File | Role |
| --- | --- |
| `components/Conversation.js` | Message list, streaming, retry, copy, read aloud |
| `components/Composer.js` | Message box, microphone, Voice replies toggle, send and stop |
| `lib/openrouter.js` | Streams chat completions from OpenRouter |
| `lib/pocketTts.js` | Talks to the Pocket TTS worker and plays the audio |
| `lib/speechInput.js` | The browser's speech recognition for spoken questions |
| `public/tts/` | Pocket TTS worker, tokenizer and ONNX Runtime Web, copied from the Zpeak repo |

With Voice replies on, a spoken question is sent when the speaker stops, and
the answer is read aloud: a voice conversation. The API key sits in the
browser, which is fine for personal testing; a backend proxy should hold it
before the app is shared.

## Auth

`lib/demoAuth.js` is a hardcoded demo login stored in `sessionStorage`. It's
for local testing only and is replaced first when the backend work starts
(see `docs/PHASES.md`).

## Folders and chat scope

- The knowledge base shows each project as a `Folder` (`components/Folder.js`, from
  React Bits, kept as published) through `components/ProjectFolders.js`. A newly
  created project's folder plays its entrance once (`newProjectId` in `DataProvider`).
- Each chat has a scope: one project or all of them, picked next to the chat input.
  `findPassages(scope, question)` in `DataProvider` loads the readable documents in
  scope and `lib/retrieval.js` picks what goes in the prompt: everything for short
  folders, otherwise the chunks (Settings chunk size, overlap, top K) that share the
  most words with the question. The backend's embeddings replace this later.
- Files attached in chat are held in memory and only added to a project after the
  person picks one and confirms on the attachment card.
