
// Small fetch wrapper for the GramConnect backend.
// Each browser tab gets its own independent login session.

const DEFAULT_BASE = import.meta.env.DEV
  ? "/api"
  : "https://gramconnect-backend-475x.onrender.com/api";
const BASE = (import.meta.env.VITE_API_URL || DEFAULT_BASE).replace(/\/$/, "");

export const FILE_BASE = BASE.startsWith("http")
  ? new URL(BASE).origin
  : "";

// Separate login token for each browser tab.
const TOKEN_KEY = "gcToken";

export const getToken = () => {
  return sessionStorage.getItem(TOKEN_KEY);
};

export const setToken = (token) => {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
};

export class ApiError extends Error {
  constructor(message, status, code, field) {
    super(message);
    this.status = status;
    this.code = code;
    this.field = field;
  }
}

async function request(path, { method = "GET", body, form, raw } = {}) {
  const headers = {};

  const token = getToken();

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  if (body) {
    headers["Content-Type"] = "application/json";
  }

  let res;

  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: form || (body ? JSON.stringify(body) : undefined)
    });
  } catch (e) {
    throw new ApiError("Cannot reach the server", 0, "NETWORK");
  }

  if (raw && res.ok) {
    return res;
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 401 && token) {
      window.dispatchEvent(new Event("gc:unauthorized"));
    }

    throw new ApiError(
      data.message || "Request failed",
      res.status,
      data.code || "ERROR",
      data.field
    );
  }

  return data;
}

export const api = {
  get: (path) => request(path),

  post: (path, body) =>
    request(path, { method: "POST", body }),

  patch: (path, body) =>
    request(path, { method: "PATCH", body }),

  del: (path) =>
    request(path, { method: "DELETE" }),

  upload: (path, form) =>
    request(path, { method: "POST", form }),

  raw: (path) =>
    request(path, { raw: true })
};
