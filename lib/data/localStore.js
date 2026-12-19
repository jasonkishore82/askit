// Keeps the app state in this browser's localStorage until a backend exists.
import { STATE_VERSION, createInitialState } from "./state";

const STORAGE_KEY = "askit.state";

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.version === STATE_VERSION) return saved;
  } catch {
    // Unreadable data is replaced with a fresh state below.
  }
  return createInitialState();
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function clearState() {
  localStorage.removeItem(STORAGE_KEY);
}
