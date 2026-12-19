// Keeps the app state in this browser's localStorage until a backend exists.
import { DEFAULT_SETTINGS } from "./constants";
import { STATE_VERSION, createInitialState } from "./state";

const STORAGE_KEY = "askit.state";

export function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Settings added after a save get their defaults.
    if (saved?.version === STATE_VERSION) return { ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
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
