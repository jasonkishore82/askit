// DEMO LOGIN FOR LOCAL TESTING ONLY.
// These details are hardcoded and ship in the browser bundle, so anyone can
// read them. Replace this with real authentication before deploying.
export const DEMO_USER = {
  name: "Jack",
  username: "jack",
  password: "jack@123",
};

const SESSION_KEY = "askit.session";

export function checkLogin({ name, username, password }) {
  return (
    name.trim().toLowerCase() === DEMO_USER.name.toLowerCase() &&
    username.trim() === DEMO_USER.username &&
    password === DEMO_USER.password
  );
}

export function startSession(name) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ name: name.trim() }));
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
