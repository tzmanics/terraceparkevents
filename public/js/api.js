const KEY = "organizerPassword";

export const getPassword = () => {
  try { return sessionStorage.getItem(KEY); } catch { return null; }
};
export const setPassword = (pw) => {
  try { sessionStorage.setItem(KEY, pw); } catch { /* the password just will not be remembered */ }
};
export const clearPassword = () => {
  try { sessionStorage.removeItem(KEY); } catch { /* nothing to clear */ }
};

async function request(path, { method = "GET", password, body } = {}) {
  const headers = {};
  if (password) headers.Authorization = `Bearer ${password}`;
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  if (res.ok) return res.status === 204 ? null : res.json();
  let data = {};
  try { data = await res.json(); } catch { /* no JSON body */ }
  throw Object.assign(new Error(data.error || "Request failed"), { status: res.status, errors: data.errors });
}

export const fetchEvents = () => request("/api/events");
export const checkPassword = (password) => request("/api/auth", { password });
export const createEvent = (password, body) => request("/api/events", { method: "POST", password, body });
export const updateEvent = (password, id, body) => request(`/api/events/${id}`, { method: "PUT", password, body });
export const removeEvent = (password, id) => request(`/api/events/${id}`, { method: "DELETE", password });
