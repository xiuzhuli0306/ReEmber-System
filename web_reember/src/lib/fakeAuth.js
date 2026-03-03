const USERS_KEY = "fake_users";
const SESSION_KEY = "fake_session";

function getUsers() {
  if (typeof window === "undefined") return [];
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function signUp({ username, email, password, dob }) {
  const users = getUsers();
  if (users.find((u) => u.email === email)) {
    throw new Error("Email already registered");
  }
  const newUser = { id: Date.now(), username, email, password, dob };
  saveUsers([...users, newUser]);
  localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));
  return newUser;
}

export function signIn({ email, password }) {
  const users = getUsers();
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) throw new Error("Invalid email or password");
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function getSession() {
  if (typeof window === "undefined") return null;
  return JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
}