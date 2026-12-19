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
| `/workspace/` | `app/workspace/page.js` | Knowledge base of the active project |
| `/workspace/chats/` | `app/workspace/chats/page.js` | Conversations of the active project |
| `/workspace/settings/` | `app/workspace/settings/page.js` | Models, retrieval, data on this device |

Everything under `/workspace/` is wrapped by `components/AppShell.js`, which
checks the session, provides data and renders the sidebar.

The active project lives in app state, not the URL, because a static export
can't pre-render routes for projects that only exist at runtime.

## Data layer (`lib/data/`)

| File | Role |
| --- | --- |
| `constants.js` | Statuses, accepted file types, size limit, default settings |
| `state.js` | Pure functions: `(state, input) => nextState` for every change |
| `localStore.js` | Loads and saves state in `localStorage` (`askit.state`, versioned) |
| `DataProvider.js` | React context; the only API components use (`useData()`, `useActiveProject()`) |

### State shape

```js
{
  version: 1,
  projects: [{ id, name, createdAt }],
  activeProjectId,
  documents: [{ id, projectId, name, size, addedAt, status }],
  conversations: [{ id, projectId, title, createdAt, updatedAt,
                   messages: [{ id, role: "user" | "notice", text, createdAt }] }],
  settings: { chatModel, embeddingModel, chunkSize, chunkOverlap, topK },
}
```

### Connecting a backend

Components never change. Swap the bodies of the actions in `DataProvider.js`:

1. Load initial state from the API instead of `loadState()`.
2. Make each action call the API, then apply the matching `state.js` function
   to the response (or refetch).
3. Keep `state.js` as the single definition of how the client state changes.

## Auth

`lib/demoAuth.js` is a hardcoded demo login stored in `sessionStorage`. It's
for local testing only and is replaced first when the backend work starts
(see `docs/PHASES.md`).
