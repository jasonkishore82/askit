"use client";

// The only place components get data from. To connect a backend, change the
// action bodies here to call the API; components keep using useData().
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import * as model from "./state";
import { clearState, loadState, saveState } from "./localStore";

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [state, setState] = useState(null);

  useEffect(() => {
    setState(loadState());
  }, []);

  useEffect(() => {
    if (state) saveState(state);
  }, [state]);

  const update = useCallback((change) => setState((current) => change(current)), []);

  const actions = useMemo(
    () => ({
      createProject: (name) => update((s) => model.createProject(s, name)),
      renameProject: (id, name) => update((s) => model.renameProject(s, id, name)),
      deleteProject: (id) => update((s) => model.deleteProject(s, id)),
      setActiveProject: (id) => update((s) => model.setActiveProject(s, id)),
      setActiveConversation: (id) => update((s) => model.setActiveConversation(s, id)),
      addDocuments: (projectId, files) => update((s) => model.addDocuments(s, projectId, files)),
      removeDocument: (id) => update((s) => model.removeDocument(s, id)),
      createConversation: (projectId) => {
        const conversation = model.buildConversation(projectId);
        update((s) => model.addConversation(s, conversation));
        return conversation;
      },
      addMessage: (conversationId, message) => update((s) => model.addMessage(s, conversationId, message)),
      updateMessage: (conversationId, messageId, changes) =>
        update((s) => model.updateMessage(s, conversationId, messageId, changes)),
      removeMessagesFrom: (conversationId, messageId) =>
        update((s) => model.removeMessagesFrom(s, conversationId, messageId)),
      deleteConversation: (id) => update((s) => model.deleteConversation(s, id)),
      updateSettings: (changes) => update((s) => model.updateSettings(s, changes)),
      resetLocalData: () => {
        clearState();
        setState(model.createInitialState());
      },
    }),
    [update]
  );

  const value = useMemo(() => ({ state, ready: state !== null, ...actions }), [state, actions]);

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
