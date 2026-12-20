# Build phases

UI first, backend later. Each phase is pushed to `dev_jason` and published to
GitHub Pages when it's done.

| Phase | Scope | Status |
| --- | --- | --- |
| 0 | Next.js static export, login, NO_AI_SLOP.md, Pages deploy | Done |
| 1 | App shell, sidebar with projects, local data layer, knowledge base with upload and document table | Done |
| 2 | Assistant: chat panel beside the knowledge base, Chats page, conversation list, composer | Done |
| 3 | Settings, not-found page, error state, favicon, touch and narrow-screen polish | Done |
| 4 | Chat as the main screen (centred conversation, recent chats in the sidebar), OpenRouter answers, Pocket TTS read aloud, spoken questions | Done |
| 5 | Projects as folders in the knowledge base, folder picker in chat (one folder or all), answers from the folder's TXT and MD files, attach in chat with an ask before adding to a folder, Settings as the first step when no API key is set | Done |

## Backend wiring order (after the UI)

1. **Auth**: replace `lib/demoAuth.js` with a real sign-in.
2. **Documents**: upload files to storage and record them (swap the documents
   repository in `lib/data/`).
3. **Indexing**: parse, chunk and embed documents through OpenRouter embeddings;
   drive the status pills from real progress.
4. **Retrieval**: query embeddings and add the matching chunks, with citations,
   to the OpenRouter chat request that already streams answers.
5. **Settings**: persist model choices and retrieval settings per account.
