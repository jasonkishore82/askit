// Pure functions that take the app state and return the next one.
// The local store and, later, a backend adapter both build on these shapes.
import { DEFAULT_PROJECT_NAME, DEFAULT_SETTINGS, DOCUMENT_STATUS } from "./constants";

export const STATE_VERSION = 1;

const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

export function createInitialState() {
  const project = { id: newId(), name: DEFAULT_PROJECT_NAME, createdAt: now() };
  return {
    version: STATE_VERSION,
    projects: [project],
    activeProjectId: project.id,
    documents: [],
    conversations: [],
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function createProject(state, name) {
  const project = { id: newId(), name: name.trim(), createdAt: now() };
  return { ...state, projects: [...state.projects, project], activeProjectId: project.id };
}

export function renameProject(state, projectId, name) {
  return {
    ...state,
    projects: state.projects.map((p) => (p.id === projectId ? { ...p, name: name.trim() } : p)),
  };
}

export function deleteProject(state, projectId) {
  const projects = state.projects.filter((p) => p.id !== projectId);
  if (projects.length === 0) return state;
  return {
    ...state,
    projects,
    activeProjectId: state.activeProjectId === projectId ? projects[0].id : state.activeProjectId,
    documents: state.documents.filter((d) => d.projectId !== projectId),
    conversations: state.conversations.filter((c) => c.projectId !== projectId),
  };
}

export function setActiveProject(state, projectId) {
  return { ...state, activeProjectId: projectId };
}

export function addDocuments(state, projectId, files) {
  const added = files.map((file) => ({
    id: newId(),
    projectId,
    name: file.name,
    size: file.size,
    addedAt: now(),
    status: DOCUMENT_STATUS.NOT_INDEXED,
  }));
  return { ...state, documents: [...added, ...state.documents] };
}

export function removeDocument(state, documentId) {
  return { ...state, documents: state.documents.filter((d) => d.id !== documentId) };
}

export function buildConversation(projectId) {
  return { id: newId(), projectId, title: "", createdAt: now(), updatedAt: now(), messages: [] };
}

export function addConversation(state, conversation) {
  return { ...state, conversations: [conversation, ...state.conversations] };
}

export function addMessage(state, conversationId, message) {
  const entry = { id: newId(), createdAt: now(), ...message };
  return {
    ...state,
    conversations: state.conversations.map((c) =>
      c.id === conversationId
        ? {
            ...c,
            title: c.title || (message.role === "user" ? message.text.slice(0, 60) : c.title),
            updatedAt: entry.createdAt,
            messages: [...c.messages, entry],
          }
        : c
    ),
  };
}

export function deleteConversation(state, conversationId) {
  return { ...state, conversations: state.conversations.filter((c) => c.id !== conversationId) };
}

export function updateSettings(state, changes) {
  return { ...state, settings: { ...state.settings, ...changes } };
}
