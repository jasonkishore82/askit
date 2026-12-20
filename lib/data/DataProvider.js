"use client";

// The only place components get data from. To connect a backend, change the
// action bodies here to call the API; components keep using useData().
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { selectPassages } from "@/lib/retrieval";
import { fileExtension } from "@/lib/format";
import * as model from "./state";
import { ALL_FOLDERS, READABLE_EXTENSIONS } from "./constants";
import { clearDocumentTexts, deleteDocumentTexts, loadDocumentTexts, saveDocumentText } from "./documentText";
import { clearState, loadState, saveState } from "./localStore";

// A document whose text can't be stored stays listed; it is just left out of answers.
const ignoreStorageError = () => {};

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, setState] = useState(null);
  // The project created most recently in this visit, so its folder can play its entrance once.
  const [newProjectId, setNewProjectId] = useState(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  // Actions that read state outside a render (documents to delete, passages to send) use this.
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  const update = useCallback((change) => setState((current) => change(current)), []);

  const actions = useMemo(
    () => ({
      createProject: (name) => {
        const project = model.buildProject(name);
        update((s) => model.addProject(s, project));
        setNewProjectId(project.id);
        return project;
      },
      clearNewProject: () => setNewProjectId(null),
      renameProject: (id, name) => update((s) => model.renameProject(s, id, name)),
      deleteProject: (id) => {
        const documentIds = stateRef.current.documents.filter((d) => d.projectId === id).map((d) => d.id);
        update((s) => model.deleteProject(s, id));
        deleteDocumentTexts(documentIds).catch(ignoreStorageError);
      },
      setActiveProject: (id) => update((s) => model.setActiveProject(s, id)),
      setActiveConversation: (id) => update((s) => model.setActiveConversation(s, id)),
      addDocuments: (projectId, files) => {
        const documents = model.buildDocuments(projectId, files);
        update((s) => model.addDocuments(s, documents));
        documents.forEach((doc, index) => {
          if (!READABLE_EXTENSIONS.includes(fileExtension(doc.name))) return;
          files[index]
            .text()
            .then((text) => saveDocumentText(doc.id, text))
            .then(() => update((s) => model.updateDocument(s, doc.id, { hasText: true })))
            .catch(ignoreStorageError);
        });
      },
      removeDocument: (id) => {
        update((s) => model.removeDocument(s, id));
        deleteDocumentTexts([id]).catch(ignoreStorageError);
      },
      // Returns the documents in a chat's scope and the passages to send with the question.
      findPassages: async (scope, question) => {
        const { documents, settings } = stateRef.current;
        const inScope = scope === ALL_FOLDERS ? documents : documents.filter((d) => d.projectId === scope);
        const readableIds = inScope.filter((d) => d.hasText).map((d) => d.id);
        const texts = readableIds.length > 0 ? await loadDocumentTexts(readableIds).catch(() => new Map()) : new Map();
        const readable = inScope.filter((d) => texts.has(d.id)).map((d) => ({ name: d.name, text: texts.get(d.id) }));
        return { documents: inScope, readableCount: readable.length, passages: selectPassages(readable, question, settings) };
      },
      createConversation: (projectId, scope) => {
        const conversation = model.buildConversation(projectId, scope);
        update((s) => model.addConversation(s, conversation));
        return conversation;
      },
      addMessage: (conversationId, message) => update((s) => model.addMessage(s, conversationId, message)),
      updateMessage: (conversationId, messageId, changes) =>
        update((s) => model.updateMessage(s, conversationId, messageId, changes)),
      removeMessagesFrom: (conversationId, messageId) =>
        update((s) => model.removeMessagesFrom(s, conversationId, messageId)),
      setConversationScope: (id, scope) => update((s) => model.setConversationScope(s, id, scope)),
      deleteConversation: (id) => update((s) => model.deleteConversation(s, id)),
      updateSettings: (changes) => update((s) => model.updateSettings(s, changes)),
      resetLocalData: () => {
        clearState();
        clearDocumentTexts().catch(ignoreStorageError);
        setState(model.createInitialState());
      },
    }),
    [update]
  );

  const value = useMemo(
    () => ({ state, ready: state !== null, newProjectId, ...actions }),
    [state, newProjectId, actions]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used inside DataProvider");
  return context;
}

export function useActiveProject() {
  const { state } = useData();
  if (!state) return null;
  return state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0];
}

export function useProjectConversations(projectId) {
  const { state } = useData();
  return useMemo(
    () =>
      state.conversations
        .filter((c) => c.projectId === projectId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [state.conversations, projectId]
  );
}

export function useProjectDocuments(projectId) {
  const { state } = useData();
  return useMemo(() => state.documents.filter((d) => d.projectId === projectId), [state.documents, projectId]);
}

export function useActiveConversation(projectId) {
  const { state } = useData();
  const conversation = state.conversations.find((c) => c.id === state.activeConversationId);
  return conversation?.projectId === projectId ? conversation : null;
}
