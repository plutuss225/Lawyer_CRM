export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
  organization_id: string;
}

export interface LoginResponse {
  status: string;
  user_type: string;
  token: string;
  user: AuthUser;
}

export interface SignupPayload {
  organization_code: string;
  full_name: string;
  email: string;
  phone: string;
  password: string;
  profile_image?: string;
}

export async function signupUser(payload: SignupPayload) {
  const res = await fetch(`${API_BASE_URL}/api/users/signup`, {
    method: "POST",
    headers: {
      accept: "*/*",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || data.error || "Signup failed");
  }

  return data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    if (res.status === 400) {
      throw new Error(data.message || "Email and password are required");
    }
    if (res.status === 401) {
      throw new Error(data.message || "Invalid email or password");
    }
    if (res.status === 403) {
      throw new Error(data.message || "Employee account is not active");
    }
    throw new Error(data.message || "Login failed");
  }

  if (typeof window !== "undefined") {
    localStorage.setItem("token", data.token);
    localStorage.setItem("user_type", data.user_type);
    localStorage.setItem("user", JSON.stringify(data.user));
  }

  return data as LoginResponse;
}

export function getStoredAuth(): {
  token: string | null;
  user_type: string | null;
  user: AuthUser | null;
} {
  if (typeof window === "undefined") {
    return { token: null, user_type: null, user: null };
  }
  const token = localStorage.getItem("token");
  const user_type = localStorage.getItem("user_type");
  const rawUser = localStorage.getItem("user");
  let user: AuthUser | null = null;
  if (rawUser) {
    try {
      user = JSON.parse(rawUser) as AuthUser;
    } catch {
      user = null;
    }
  }
  return { token, user_type, user };
}

export function clearStoredAuth() {
  if (typeof window === "undefined") return;
  localStorage.removeItem("token");
  localStorage.removeItem("user_type");
  localStorage.removeItem("user");
}

export function logoutAndRedirect() {
  clearStoredAuth();
  if (typeof window !== "undefined" && window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

export async function apiFetch<T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  if (!token) {
    logoutAndRedirect();
    throw new Error("No authentication token available");
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });

  if (res.status === 401) {
    logoutAndRedirect();
    throw new Error("Session expired. Please log in again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || `Request failed with status ${res.status}`);
  }

  return data as T;
}
