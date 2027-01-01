export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

export interface AuthUser {
  id: number | string;
  name: string;
  full_name?: string;
  email: string;
  phone?: string;
  role: string;
  user_type?: string;
  organization_id: string;
  organization_code?: string;
  profile_image?: string | null;
  account_status?: string;
  email_verified?: number;
  last_login?: string | null;
  created_at?: string;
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
  window.localStorage.clear();
  window.dispatchEvent(new Event("legaldesk-employee-change"));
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

function normalizeProfileImage(img: unknown): string | null {
  if (
    typeof img === "string" &&
    (img.startsWith("http") || img.startsWith("/") || img.startsWith("data:"))
  ) {
    return img;
  }
  return null;
}

export async function fetchEmployeeMe(): Promise<AuthUser> {
  const response = await apiFetch<
    AuthUser | { user?: AuthUser; data?: AuthUser }
  >("/api/users/me", {
    method: "GET",
  });

  const raw =
    (response as { user?: AuthUser; data?: AuthUser }).user ??
    (response as { user?: AuthUser; data?: AuthUser }).data ??
    (response as AuthUser);

  const normalized: AuthUser = {
    ...raw,
    name: raw.name || raw.full_name || "Employee",
    role: raw.role || "employee",
    profile_image: normalizeProfileImage(raw.profile_image),
  };

  if (typeof window !== "undefined") {
    localStorage.setItem("user", JSON.stringify(normalized));
  }

  return normalized;
}

export async function fetchAuthMe(): Promise<AuthUser> {
  const { user_type, user } = getStoredAuth();
  const isEmployee =
    user_type === "employee" ||
    user?.role?.toLowerCase() === "employee" ||
    user?.user_type?.toLowerCase() === "employee";

  if (isEmployee) {
    return fetchEmployeeMe();
  }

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
    profile_image: normalizeProfileImage(raw.profile_image),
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

export interface AdminAttendanceApiRecord {
  id?: string | number;
  user_id?: string | number;
  employee_id?: string | number;
  name?: string;
  full_name?: string;
  employee_name?: string;
  email?: string;
  role?: string;
  designation?: string;
  department?: string;
  date?: string;
  attendance_date?: string;
  check_in?: string | null;
  checkIn?: string | null;
  login_time?: string | null;
  check_out?: string | null;
  checkOut?: string | null;
  logout_time?: string | null;
  working_hours?: string | null;
  workingHours?: string | null;
  work_hours?: string | null;
  hours?: string | null;
  status?: string;
  user?: {
    id?: string | number;
    name?: string;
    full_name?: string;
    email?: string;
    role?: string;
    department?: string;
  };
}

export interface AdminAttendanceApiResponse {
  status?: string;
  records?: AdminAttendanceApiRecord[];
  attendance?: AdminAttendanceApiRecord[];
  data?:
    | AdminAttendanceApiRecord[]
    | {
        records?: AdminAttendanceApiRecord[];
        attendance?: AdminAttendanceApiRecord[];
      };
}

export async function fetchAdminAttendance(params: {
  date?: string;
  user_id?: string;
  status?: string;
}): Promise<AdminAttendanceApiResponse> {
  const qs = new URLSearchParams();
  if (params.date) qs.set("date", params.date);
  if (params.user_id) qs.set("user_id", params.user_id);
  if (params.status && params.status !== "All") qs.set("status", params.status);
  const queryStr = qs.toString();

  return apiFetch<AdminAttendanceApiResponse>(
    `/api/attendance/admin${queryStr ? `?${queryStr}` : ""}`,
    { method: "GET" }
  );
}

export interface FieldLocationPayload {
  latitude: number;
  longitude: number;
  accuracy?: number;
  remarks?: string;
}

export interface FieldLocationResponse {
  status?: string;
  message?: string;
  data?: {
    id?: string | number;
    user_id?: string | number;
    latitude?: number;
    longitude?: number;
    created_at?: string;
  };
}

export async function logFieldLocation(
  payload: FieldLocationPayload
): Promise<FieldLocationResponse> {
  return apiFetch<FieldLocationResponse>("/api/attendance/field-location", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface FieldLocationApiRecord {
  id?: string | number;
  user_id?: string | number;
  employee_id?: string | number;
  employee_name?: string;
  full_name?: string;
  name?: string;
  role?: string;
  address?: string;
  location_address?: string;
  latitude?: number | string;
  longitude?: number | string;
  lat?: number | string;
  lng?: number | string;
  recorded_at?: string;
  created_at?: string;
  timestamp?: string;
  remarks?: string;
  user?: {
    id?: string | number;
    name?: string;
    full_name?: string;
    role?: string;
  };
}

export interface FieldLocationsApiResponse {
  status?: string;
  locations?: FieldLocationApiRecord[];
  records?: FieldLocationApiRecord[];
  data?:
    | FieldLocationApiRecord[]
    | {
        locations?: FieldLocationApiRecord[];
        records?: FieldLocationApiRecord[];
      };
}

export async function fetchFieldLocations(params: {
  user_id?: string;
  date?: string;
}): Promise<FieldLocationsApiResponse> {
  const qs = new URLSearchParams();
  if (params.user_id) qs.set("user_id", params.user_id);
  if (params.date) qs.set("date", params.date);
  const queryStr = qs.toString();

  return apiFetch<FieldLocationsApiResponse>(
    `/api/attendance/field-locations${queryStr ? `?${queryStr}` : ""}`,
    { method: "GET" }
  );
}
export interface FetchUsersParams {
  organization_id?: string;
  search?: string;
  account_status?: string;
  page?: number;
  limit?: number;
}

export interface ApiEmployeeUser {
  id: string;
  organization_id: string;
  full_name: string;
  email: string;
  phone: string;
  shift_id: string | null;
  account_status: string;
  email_verified: number;
  last_login: string | null;
  created_at: string;
  role?: string;
  department?: string;
  profile_image?: string | null;
}

export interface FetchUsersResponse {
  status: string;
  employees: ApiEmployeeUser[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    total_pages: number;
  };
}

export async function fetchUsers(
  params: FetchUsersParams = {}
): Promise<FetchUsersResponse> {
  const query = new URLSearchParams();
  if (params.organization_id) {
    query.set("organization_id", params.organization_id);
  }
  if (params.search) {
    query.set("search", params.search);
  }
  if (params.account_status) {
    query.set("account_status", params.account_status);
  }
  if (params.page !== undefined) {
    query.set("page", String(params.page));
  }
  if (params.limit !== undefined) {
    query.set("limit", String(params.limit));
  }

  const qs = query.toString();
  return apiFetch<FetchUsersResponse>(`/api/users${qs ? `?${qs}` : ""}`, {
    method: "GET",
  });
}

export interface CreateTeamPayload {
  organization_id: string;
  team_name: string;
  description: string;
  team_leader_id: string;
  status: boolean;
}

export interface CreateTeamResponse {
  status?: string;
  message?: string;
  team?: {
    id?: string;
    organization_id?: string;
    team_name?: string;
    description?: string;
    team_leader_id?: string;
    status?: boolean | number;
  };
  data?: unknown;
}

export async function createTeam(
  payload: CreateTeamPayload
): Promise<CreateTeamResponse> {
  return apiFetch<CreateTeamResponse>("/api/teams", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface ApiTeam {
  id: string;
  organization_id: string;
  team_name: string;
  description: string;
  team_leader_id: string;
  status: number | boolean;
  created_at: string;
  updated_at: string;
}

export interface FetchTeamsParams {
  organization_id?: string;
}

export interface FetchTeamsResponse {
  status: string;
  teams: ApiTeam[];
}

export async function fetchTeams(
  params: FetchTeamsParams = {}
): Promise<FetchTeamsResponse> {
  const query = new URLSearchParams();
  if (params.organization_id) {
    query.set("organization_id", params.organization_id);
  }
  const qs = query.toString();
  return apiFetch<FetchTeamsResponse>(`/api/teams${qs ? `?${qs}` : ""}`, {
    method: "GET",
  });
}

export interface FetchTeamByIdResponse {
  status?: string;
  team?: ApiTeam;
  data?: ApiTeam;
}

export async function fetchTeamById(
  id: string
): Promise<FetchTeamByIdResponse> {
  return apiFetch<FetchTeamByIdResponse>(
    `/api/teams/${encodeURIComponent(id)}`,
    {
      method: "GET",
    }
  );
}

export interface UpdateTeamPayload {
  team_name: string;
  description: string;
  team_leader_id: string;
  status: boolean;
}

export interface UpdateTeamResponse {
  status?: string;
  message?: string;
  team?: ApiTeam;
  data?: ApiTeam;
}

export async function updateTeam(
  id: string,
  payload: UpdateTeamPayload
): Promise<UpdateTeamResponse> {
  return apiFetch<UpdateTeamResponse>(
    `/api/teams/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export interface DeleteTeamResponse {
  status?: string;
  message?: string;
}

export async function deleteTeam(id: string): Promise<DeleteTeamResponse> {
  return apiFetch<DeleteTeamResponse>(
    `/api/teams/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
}

export interface ApiTeamEmployee {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  account_status: string;
  shift_id: string | null;
  assignment_id: string;
  designation_id: string | null;
  is_primary: number | boolean;
  effective_from: string | null;
  effective_to: string | null;
  assignment_status: string;
}

export interface FetchTeamEmployeesParams {
  status?: "active" | "transferred" | "ended" | "";
}

export interface FetchTeamEmployeesResponse {
  status: string;
  team: {
    id: string;
    team_name: string;
  };
  employees: ApiTeamEmployee[];
}

export async function fetchTeamEmployees(
  id: string,
  params: FetchTeamEmployeesParams = {}
): Promise<FetchTeamEmployeesResponse> {
  const query = new URLSearchParams();
  if (params.status) {
    query.set("status", params.status);
  }
  const qs = query.toString();
  return apiFetch<FetchTeamEmployeesResponse>(
    `/api/teams/${encodeURIComponent(id)}/employees${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
    }
  );
}

export interface CreateExpensePayload {
  title: string;
  description: string;
  amount: number;
  expense_date: string;
  bill_file?: string;
  bill_url?: string;
}

export interface CreateExpenseResponse {
  status?: string;
  message?: string;
  expense?: {
    id?: string;
    title?: string;
    description?: string;
    amount?: number;
    expense_date?: string;
    bill_file?: string;
    bill_url?: string;
    status?: string;
  };
  data?: unknown;
}

export async function createExpense(
  payload: CreateExpensePayload
): Promise<CreateExpenseResponse> {
  return apiFetch<CreateExpenseResponse>("/api/expenses", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface ApiExpense {
  id: string;
  user_id?: string;
  employee_name?: string;
  title: string;
  description?: string;
  amount: number | string;
  expense_date?: string;
  bill_file?: string | null;
  bill_url?: string | null;
  status?: string;
  remarks?: string | null;
  created_at?: string;
}

export interface FetchMyExpensesResponse {
  status: string;
  expenses: ApiExpense[];
}

export async function fetchMyExpenses(): Promise<FetchMyExpensesResponse> {
  return apiFetch<FetchMyExpensesResponse>("/api/expenses/my", {
    method: "GET",
  });
}
