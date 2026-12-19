// DEMO LOGIN FOR LOCAL TESTING ONLY.
// These details are hardcoded and ship in the browser bundle, so anyone can
// read them. Replace this with real authentication before deploying.
export const DEMO_USER = {
  username: "jack",
  password: "jack@123",
};

const SESSION_KEY = "askit.session";

export function checkLogin({ username, password }) {
  return username.trim() === DEMO_USER.username && password === DEMO_USER.password;
}

export function startSession(username) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: username.trim() }));
}

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY));
  } catch {
    return null;
  }
}

export function endSession() {
  sessionStorage.removeItem(SESSION_KEY);
}
