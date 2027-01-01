export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export interface AuthUser {
  id: number;
  name: string;
  full_name?: string;
  email: string;
  phone?: string;
  role: string;
  user_type?: string;
  organization_id: string;
  organization_code?: string;
  profile_image?: string;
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

export async function fetchAuthMe(): Promise<AuthUser> {
  const response = await apiFetch<
    AuthUser | { user?: AuthUser; data?: AuthUser }
  >("/api/auth/me", {
    method: "GET",
  });

  const raw =
    (response as { user?: AuthUser; data?: AuthUser }).user ??
    (response as { user?: AuthUser; data?: AuthUser }).data ??
    (response as AuthUser);

  const normalized: AuthUser = {
    ...raw,
    name: raw.name || raw.full_name || "Admin",
  };

  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(normalized));
  }

  return normalized;
}

export interface OfficeSettingsPayload {
  organization_id: string;
  office_latitude: number;
  office_longitude: number;
  geofence_radius_meters: number;
  wifi_ssid: string;
  wifi_bssid: string;
  office_address?: string;
}

export interface OfficeSettingsResponse {
  status?: string;
  message?: string;
  data?: OfficeSettingsPayload;
}

export async function updateOfficeSettings(
  payload: OfficeSettingsPayload
): Promise<OfficeSettingsResponse> {
  return apiFetch<OfficeSettingsResponse>("/api/attendance/office-settings", {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export interface AttendanceCalendarApiDay {
  day?: number;
  date?: string;
  status?: string;
  check_in?: string | null;
  checkIn?: string | null;
  login_time?: string | null;
  check_out?: string | null;
  checkOut?: string | null;
  logout_time?: string | null;
  working_hours?: string | null;
  workingHours?: string | null;
  work_hours?: string | null;
}

export interface AttendanceCalendarApiSummary {
  present?: number;
  present_days?: number;
  late?: number;
  late_days?: number;
  on_leave?: number;
  leave?: number;
  leave_days?: number;
  absent?: number;
  absent_days?: number;
  present_percentage?: number;
  attendance_percentage?: number;
  expected_days?: number;
  actual_days?: number;
  expected_hours?: string;
  expected_hrs?: string;
  completed_hours?: string;
  completed_hrs?: string;
}

export interface AttendanceCalendarApiResponse {
  status?: string;
  month?: number;
  year?: number;
  calendar?: AttendanceCalendarApiDay[];
  days?: AttendanceCalendarApiDay[];
  records?: AttendanceCalendarApiDay[];
  summary?: AttendanceCalendarApiSummary;
  data?: {
    calendar?: AttendanceCalendarApiDay[];
    days?: AttendanceCalendarApiDay[];
    records?: AttendanceCalendarApiDay[];
    summary?: AttendanceCalendarApiSummary;
  };
}

export async function fetchAttendanceCalendar(
  month: number,
  year: number
): Promise<AttendanceCalendarApiResponse> {
  return apiFetch<AttendanceCalendarApiResponse>(
    `/api/attendance/calendar?month=${month}&year=${year}`,
    { method: "GET" }
  );
}
