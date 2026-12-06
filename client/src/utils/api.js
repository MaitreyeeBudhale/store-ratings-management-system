const API_BASE = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "token";
const USER_KEY = "user";

export const ROLE_LABELS = {
  SYSTEM_ADMIN: "Admin",
  NORMAL_USER: "Normal User",
  STORE_OWNER: "Store Owner",
};

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuth(user, token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
  window.dispatchEvent(new Event("auth-change"));
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new Event("auth-change"));
}

export function roleHomeRoute(role) {
  switch (role) {
    case "SYSTEM_ADMIN":
      return "/admin";
    case "STORE_OWNER":
      return "/owner";
    case "NORMAL_USER":
    default:
      return "/user";
  }
}

async function apiRequest(path, { method = "GET", body, auth = true } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (auth) {
    const token = getToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearAuth();
    }
    throw new Error(data.message || data.error || "Request failed");
  }

  return data;
}

// Auth
export const loginApi = (payload) =>
  apiRequest("/api/auth/login", { method: "POST", body: payload, auth: false });

export const registerApi = (payload) =>
  apiRequest("/api/auth/register", {
    method: "POST",
    body: payload,
    auth: false,
  });

export const updatePasswordApi = (payload) =>
  apiRequest("/api/auth/password", { method: "PATCH", body: payload });

export async function logoutApi() {
  try {
    if (getToken()) {
      await apiRequest("/api/auth/logout", { method: "GET" });
    }
  } catch {
    // Ignore logout errors when clearing local session
  } finally {
    clearAuth();
  }
}

// Stores (All logged-in users)
export const getStoresApi = () => apiRequest("/api/stores");
export const getStoreByIdApi = (id) => apiRequest(`/api/stores/${id}`);

// Ratings (Normal User)
export const submitRatingApi = (payload) =>
  apiRequest("/api/ratings", { method: "POST", body: payload });

export const updateRatingApi = (id, payload) =>
  apiRequest(`/api/ratings/${id}`, { method: "PATCH", body: payload });

// Admin
export const getAdminDashboardApi = () => apiRequest("/api/admin/dashboard");
export const getAdminUsersApi = () => apiRequest("/api/admin/users");
export const getAdminUserByIdApi = (id) => apiRequest(`/api/admin/users/${id}`);
export const createAdminUserApi = (payload) =>
  apiRequest("/api/admin/users", { method: "POST", body: payload });
export const getAdminStoresApi = () => apiRequest("/api/admin/stores");
export const createAdminStoreApi = (payload) =>
  apiRequest("/api/admin/stores", { method: "POST", body: payload });

// Store Owner
export const getOwnerDashboardApi = () => apiRequest("/api/owner/dashboard");
