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

  const rawAny = raw as AuthUser & {
    organizationId?: string | number;
    org_id?: string | number;
    organization?: { id?: string | number };
  };

  let orgId =
    rawAny.organization_id ??
    rawAny.organizationId ??
    rawAny.org_id ??
    rawAny.organization?.id ??
    "";

  if (!orgId && typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token && token.includes(".")) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        orgId =
          payload.organization_id ??
          payload.organizationId ??
          payload.org_id ??
          "";
      } catch {
        // ignore malformed token
      }
    }
  }

  const normalized: AuthUser = {
    ...raw,
    name: raw.name || raw.full_name || "Admin",
    organization_id: String(orgId || ""),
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

export interface ApiClientPayload {
  client_type: "individual" | "corporate";
  client_name: string;
  mobile_number: string;
  email: string;
  address: string;
  requirement_type: "document" | "case";
  document_type?: string;
  case_type?: string;
  workflow_template_id?: string;
}

export async function getClients() {
  return apiFetch<{ data?: any[]; clients?: any[] }>("/api/clients");
}

export async function createClient(payload: ApiClientPayload) {
  return apiFetch("/api/clients", {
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

export interface EmployeeRegularizationPayload {
  date: string;
  requested_check_in: string;
  requested_check_out: string;
  reason: string;
}

export interface EmployeeRegularizationApiRecord {
  id?: string | number;
  date?: string;
  attendance_date?: string;
  requested_check_in?: string;
  requested_check_out?: string;
  login_time?: string;
  logout_time?: string;
  reason?: string;
  status?: string;
}

export interface EmployeeRegularizationResponse {
  status?: string;
  message?: string;
  data?: EmployeeRegularizationApiRecord;
  regularization?: EmployeeRegularizationApiRecord;
}

export async function submitEmployeeRegularization(
  payload: EmployeeRegularizationPayload
): Promise<EmployeeRegularizationResponse> {
  return apiFetch<EmployeeRegularizationResponse>(
    "/api/regularization/employee",
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function updateClient(id: string | number, payload: Partial<ApiClientPayload>) {
  return apiFetch(`/api/clients/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteClient(id: string | number) {
  return apiFetch(`/api/clients/${id}`, {
    method: "DELETE",
  });
}

export async function getWorkflows() {
  return apiFetch<{ data?: any[]; templates?: any[]; workflows?: any[] }>(
    "/api/workflow-engine/templates"
  );
}

export async function getWorkflowById(id: string | number) {
  return apiFetch(`/api/workflow-engine/templates/${id}`);
}

export async function createWorkflow(payload: unknown) {
  return apiFetch("/api/workflow-engine/templates", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateWorkflow(id: string | number, payload: unknown) {
  return apiFetch(`/api/workflow-engine/templates/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function deleteWorkflow(id: string | number) {
  return apiFetch(`/api/workflow-engine/templates/${id}`, {
    method: "DELETE",
  });
}

// Client Requirement & Quotations
export async function setClientRequirement(
  clientId: string | number,
  payload: {
    requirement_type: "document" | "case";
    document_type?: string;
    case_type?: string;
    workflow_template_id?: string;
  }
) {
  return apiFetch(`/api/clients/${clientId}/requirement`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function createQuotation(payload: {
  client_id: string | number;
  items: Array<{ title: string; amount: number }>;
  total_amount: number;
  payment_phases?: Array<{ payment_step: string; amount: number }>;
}) {
  return apiFetch("/api/quotations", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function sendQuotation(quotationId: string | number) {
  return apiFetch(`/api/quotations/${quotationId}/send`, {
    method: "PATCH",
  });
}

export async function recordQuotationPayment(
  quotationId: string | number,
  payload: { payment_step: string; amount: number }
) {
  return apiFetch(`/api/quotations/${quotationId}/payments`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function startQuotationWorkflow(quotationId: string | number) {
  return apiFetch(`/api/quotations/${quotationId}/start-workflow`, {
    method: "POST",
  });
}

// Employee Execution ("My Work")
export async function getTaskDocumentTypes() {
  return apiFetch<{ data?: any[]; document_types?: any[] }>("/api/tasks/document-types");
}

export async function createTaskDocumentType(payload: {
  name: string;
  code?: string;
  payment_condition?: string;
  description?: string;
}) {
  return apiFetch("/api/tasks/document-types", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function getMyWorkTasks() {
  return apiFetch<{ data?: any[]; tasks?: any[] }>("/api/tasks/my-work");
}

export async function acceptTask(taskId: string | number) {
  return apiFetch(`/api/tasks/${taskId}/accept`, { method: "PATCH" });
}

export async function startTask(taskId: string | number) {
  return apiFetch(`/api/tasks/${taskId}/start`, { method: "PATCH" });
}

export async function reassignTask(
  taskId: string | number,
  payload: { employee_id: string | number }
) {
  return apiFetch(`/api/tasks/${taskId}/reassign`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

// Stage Submission, File Verification, Review & Instance Progress
export async function submitStageInstance(
  stageInstanceId: string | number,
  form_data: Record<string, unknown>
) {
  return apiFetch(
    `/api/workflow-engine/stage-instances/${stageInstanceId}/submit`,
    {
      method: "POST",
      body: JSON.stringify({ form_data }),
    }
  );
}

export async function verifyStageFile(
  fileId: string | number,
  payload: { status: "verified" | "rejected"; verification_note?: string }
) {
  return apiFetch(`/api/workflow-engine/stage-files/${fileId}/verify`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function reviewStageInstance(
  stageInstanceId: string | number,
  payload: {
    decision: "approved" | "correction_required" | "rejected";
    note?: string;
  }
) {
  return apiFetch(
    `/api/workflow-engine/stage-instances/${stageInstanceId}/review`,
    {
      method: "POST",
      body: JSON.stringify(payload),
    }
  );
}

export async function fetchEmployeeRegularizations(): Promise<
  | EmployeeRegularizationApiRecord[]
  | {
      records?: EmployeeRegularizationApiRecord[];
      requests?: EmployeeRegularizationApiRecord[];
      regularizations?: EmployeeRegularizationApiRecord[];
      data?: EmployeeRegularizationApiRecord[];
    }
> {
  return apiFetch("/api/regularization/employee", { method: "GET" });
}

export interface AdminRegularizationApiRecord {
  id?: string | number;
  user_id?: string | number;
  employee_name?: string;
  full_name?: string;
  name?: string;
  date?: string;
  attendance_date?: string;
  request_type?: string;
  type?: string;
  requested_check_in?: string;
  requested_check_out?: string;
  login_time?: string;
  logout_time?: string;
  reason?: string;
  status?: string;
  user?: {
    id?: string | number;
    name?: string;
    full_name?: string;
  };
}

export interface AdminRegularizationsResponse {
  status?: string;
  regularizations?: AdminRegularizationApiRecord[];
  records?: AdminRegularizationApiRecord[];
  requests?: AdminRegularizationApiRecord[];
  data?: AdminRegularizationApiRecord[];
  total?: number;
  total_records?: number;
  totalPages?: number;
  total_pages?: number;
  page?: number;
  limit?: number;
  pagination?: {
    total?: number;
    total_records?: number;
    totalPages?: number;
    total_pages?: number;
    page?: number;
    limit?: number;
  };
}

export async function fetchAdminRegularizations(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<AdminRegularizationsResponse> {
  const qs = new URLSearchParams();
  if (
    params.status &&
    params.status !== "All" &&
    params.status !== "All Statuses"
  ) {
    qs.set("status", params.status);
  }
  if (params.search && params.search.trim()) {
    qs.set("search", params.search.trim());
  }
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? 10));

  const queryStr = qs.toString();
  return apiFetch<AdminRegularizationsResponse>(
    `/api/regularization/admin?${queryStr}`,
    { method: "GET" }
  );
}

export interface ApproveRegularizationPayload {
  status?: "Approved" | "Rejected";
  admin_remark?: string;
}

export interface ApproveRegularizationResponse {
  status?: string;
  message?: string;
  data?: AdminRegularizationApiRecord;
}

export async function approveAdminRegularization(
  id: string,
  payload: ApproveRegularizationPayload = { status: "Approved" }
): Promise<ApproveRegularizationResponse> {
  return apiFetch<ApproveRegularizationResponse>(
    `/api/regularization/admin/${encodeURIComponent(id)}/approve`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

export interface RejectRegularizationPayload {
  review_note: string;
}

export async function rejectAdminRegularization(
  id: string,
  payload: RejectRegularizationPayload
): Promise<ApproveRegularizationResponse> {
  return apiFetch<ApproveRegularizationResponse>(
    `/api/regularization/admin/${encodeURIComponent(id)}/reject`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    }
  );
}

export interface ShiftApiRecord {
  id?: string | number;
  organization_id?: string | number;
  name?: string;
  shift_name?: string;
  start_time?: string;
  startTime?: string;
  end_time?: string;
  endTime?: string;
  grace_period_minutes?: number;
  gracePeriodMinutes?: number;
  week_off_days?: string[];
  weekOffs?: string[];
  is_active?: boolean | number;
  isActive?: boolean | number;
  status?: string;
}

export interface CreateShiftPayload {
  organization_id: string;
  shift_name: string;
  start_time: string;
  end_time: string;
  grace_period_minutes: number;
  week_off_days: string[];
  is_active?: boolean;
}

export function getStoredOrganizationId(): string {
  if (typeof window === "undefined") return "";
  const direct = localStorage.getItem("organization_id");
  if (direct) return direct;

  const rawUser = localStorage.getItem("user");
  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser);
      const id =
        parsed?.organization_id ??
        parsed?.organizationId ??
        parsed?.org_id ??
        parsed?.organization?.id;
      if (id !== undefined && id !== null && id !== "") return String(id);
    } catch {
      // ignore invalid JSON
    }
  }

  const token = localStorage.getItem("token");
  if (token && token.includes(".")) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const id =
        payload?.organization_id ??
        payload?.organizationId ??
        payload?.org_id;
      if (id !== undefined && id !== null && id !== "") return String(id);
    } catch {
      // ignore invalid JWT
    }
  }
  return "";
}

export interface CreateShiftResponse {
  status?: string;
  message?: string;
  shift?: ShiftApiRecord;
  data?: ShiftApiRecord;
}

export interface FetchShiftsResponse {
  status?: string;
  shifts?: ShiftApiRecord[];
  data?: ShiftApiRecord[];
}

export async function fetchShifts(): Promise<
  FetchShiftsResponse | ShiftApiRecord[]
> {
  return apiFetch<FetchShiftsResponse | ShiftApiRecord[]>("/api/shifts", {
    method: "GET",
  });
}

export async function createShift(
  payload: CreateShiftPayload
): Promise<CreateShiftResponse> {
  return apiFetch<CreateShiftResponse>("/api/shifts", {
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

export async function updateShift(
  id: string,
  payload: Partial<CreateShiftPayload>
): Promise<CreateShiftResponse> {
  return apiFetch<CreateShiftResponse>(
    `/api/shifts/${encodeURIComponent(id)}`,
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

export async function deleteShift(
  id: string
): Promise<{ status?: string; message?: string }> {
  return apiFetch(`/api/shifts/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export interface AssignShiftPayload {
  shift_id: string;
  user_id?: string;
  user_ids?: string[];
}

export async function assignShift(
  payload: AssignShiftPayload
): Promise<{ status?: string; message?: string }> {
  return apiFetch("/api/shifts/assign", {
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
  verification_note?: string | null;
  payment_method?: string | null;
  transaction_ref?: string | null;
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

export interface FetchAdminExpensesParams {
  status?: "pending" | "verified" | "rejected" | "paid" | "";
  user_id?: string;
}

export interface FetchAdminExpensesResponse {
  status?: string;
  expenses?: ApiExpense[];
  data?: ApiExpense[];
}

export async function fetchAdminExpenses(
  params: FetchAdminExpensesParams = {}
): Promise<FetchAdminExpensesResponse> {
  const query = new URLSearchParams();
  if (params.status) {
    query.set("status", params.status);
  }
  if (params.user_id) {
    query.set("user_id", params.user_id);
  }
  const qs = query.toString();
  return apiFetch<FetchAdminExpensesResponse>(
    `/api/expenses/admin${qs ? `?${qs}` : ""}`,
    {
      method: "GET",
    }
  );
}

export interface VerifyAdminExpensePayload {
  status: "verified" | "rejected";
  verification_note: string;
}

export interface VerifyAdminExpenseResponse {
  status?: string;
  message?: string;
  expense?: ApiExpense;
  data?: ApiExpense;
}

export async function verifyAdminExpense(
  id: string,
  payload: VerifyAdminExpensePayload
): Promise<VerifyAdminExpenseResponse> {
  return apiFetch<VerifyAdminExpenseResponse>(
    `/api/expenses/admin/${encodeURIComponent(id)}/verify`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}

export interface PayAdminExpensePayload {
  payment_method: string;
  transaction_ref: string;
}

export interface PayAdminExpenseResponse {
  status?: string;
  message?: string;
  expense?: ApiExpense;
  data?: ApiExpense;
}

export async function payAdminExpense(
  id: string,
  payload: PayAdminExpensePayload
): Promise<PayAdminExpenseResponse> {
  return apiFetch<PayAdminExpenseResponse>(
    `/api/expenses/admin/${encodeURIComponent(id)}/pay`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    }
  );
}
export interface ApplyLeavePayload {
  user_id: string | number;
  leave_type: string;
  start_date: string;
  end_date: string;
  reason: string;
}

export interface EmployeeLeaveApiRecord {
  id?: string | number;
  user_id?: string | number;
  leave_type?: string;
  leaveType?: string;
  start_date?: string;
  startDate?: string;
  end_date?: string;
  endDate?: string;
  total_days?: number;
  days?: number;
  reason?: string;
  status?: string;
}

export interface ApplyLeaveResponse {
  status?: string;
  message?: string;
  leave?: EmployeeLeaveApiRecord;
  data?: EmployeeLeaveApiRecord;
}

export async function applyEmployeeLeave(
  payload: ApplyLeavePayload
): Promise<ApplyLeaveResponse> {
  return apiFetch<ApplyLeaveResponse>("/api/leaves/apply", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchEmployeeLeaves(): Promise<
  | EmployeeLeaveApiRecord[]
  | {
      leaves?: EmployeeLeaveApiRecord[];
      records?: EmployeeLeaveApiRecord[];
      data?: EmployeeLeaveApiRecord[];
    }
> {
  return apiFetch("/api/leaves/my", { method: "GET" });
}

export interface ApiDesignation {
  id: string;
  name?: string;
  designation_name?: string;
  title?: string;
  organization_id?: string;
}

export async function fetchDesignations(
  organizationId?: string
): Promise<ApiDesignation[]> {
  const qs = organizationId
    ? `?organization_id=${encodeURIComponent(organizationId)}`
    : "";
  const candidates = [
    `/api/designations${qs}`,
    `/api/roles${qs}`,
    `/api/teams/designations${qs}`,
  ];

  for (const endpoint of candidates) {
    try {
      const res = await apiFetch<
        | ApiDesignation[]
        | {
            designations?: ApiDesignation[];
            roles?: ApiDesignation[];
            records?: ApiDesignation[];
            data?: ApiDesignation[];
          }
      >(endpoint, { method: "GET" });

      if (Array.isArray(res)) return res;
      return res.designations ?? res.roles ?? res.records ?? res.data ?? [];
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : "";
      if (msg.includes("route not found") || msg.includes("404")) {
        continue;
      }
      throw err;
    }
  }

  return [];
}

export interface CreateAssignmentPayload {
  organization_id: string;
  user_id: string;
  team_id: string;
  designation_id: string;
  effective_from: string;
  effective_to: string | null;
  is_primary: boolean;
  status: string;
}

export async function createAssignment(
  payload: CreateAssignmentPayload
): Promise<{ status?: string; message?: string; data?: unknown }> {
  return apiFetch("/api/assignments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface AssignmentApiRecord {
  id?: string | number;
  organization_id?: string | number;
  user_id?: string | number;
  employee_name?: string;
  full_name?: string;
  team_id?: string | number;
  team_name?: string;
  designation_id?: string | number;
  designation_name?: string;
  designation?: string;
  effective_from?: string | null;
  effective_to?: string | null;
  is_primary?: boolean | number;
  status?: string;
  user?: { id?: string | number; full_name?: string; name?: string };
  team?: { id?: string | number; team_name?: string; name?: string };
  designation_obj?: { id?: string | number; name?: string; title?: string };
}

export interface FetchAssignmentsResponse {
  status?: string;
  assignments?: AssignmentApiRecord[];
  records?: AssignmentApiRecord[];
  data?: AssignmentApiRecord[];
}

export async function fetchAssignments(params: {
  organization_id?: string;
  user_id?: string;
  team_id?: string;
  status?: string;
}): Promise<FetchAssignmentsResponse | AssignmentApiRecord[]> {
  const qs = new URLSearchParams();
  if (params.organization_id) qs.set("organization_id", params.organization_id);
  if (params.user_id) qs.set("user_id", params.user_id);
  if (params.team_id) qs.set("team_id", params.team_id);
  if (params.status) qs.set("status", params.status);
  const queryStr = qs.toString();

  return apiFetch<FetchAssignmentsResponse | AssignmentApiRecord[]>(
    `/api/assignments${queryStr ? `?${queryStr}` : ""}`,
    { method: "GET" }
  );
}

export interface TeamStatItem {
  id?: string | number;
  team_id?: string | number;
  team_name?: string;
  name?: string;
  employee_count?: number;
  total_employees?: number;
  team_leader_id?: string | number | null;
  status?: boolean | number | string;
}

export interface TeamStatsSummary {
  total_teams?: number;
  active_teams?: number;
  inactive_teams?: number;
  total_assigned_employees?: number;
  total_employees?: number;
}

export interface TeamStatsResponse {
  status?: string;
  summary?: TeamStatsSummary;
  team_wise?: TeamStatItem[];
  total_teams?: number;
  active_teams?: number;
  inactive_teams?: number;
  total_employees?: number;
  total_assigned_employees?: number;
  team_stats?: TeamStatItem[];
  teams?: TeamStatItem[];
  data?: {
    summary?: TeamStatsSummary;
    team_wise?: TeamStatItem[];
    total_teams?: number;
    active_teams?: number;
    inactive_teams?: number;
    total_employees?: number;
    total_assigned_employees?: number;
    team_stats?: TeamStatItem[];
    teams?: TeamStatItem[];
  };
}

export async function fetchTeamStats(
  organizationId: string
): Promise<TeamStatsResponse> {
  return apiFetch<TeamStatsResponse>(
    `/api/teams/stats?organization_id=${encodeURIComponent(organizationId)}`,
    { method: "GET" }
  );
}

export interface AdminLeaveApiRecord {
  id?: string | number;
  user_id?: string | number;
  employee_name?: string;
  full_name?: string;
  name?: string;
  email?: string;
  role?: string;
  department?: string;
  leave_type?: string;
  leaveType?: string;
  start_date?: string;
  startDate?: string;
  end_date?: string;
  endDate?: string;
  total_days?: number;
  days?: number;
  reason?: string;
  status?: string;
  created_at?: string;
  applied_on?: string;
  admin_note?: string;
  rejection_reason?: string;
  user?: {
    id?: string | number;
    name?: string;
    full_name?: string;
    email?: string;
    role?: string;
    department?: string;
  };
}

export interface AdminLeavesResponse {
  status?: string;
  leaves?: AdminLeaveApiRecord[];
  records?: AdminLeaveApiRecord[];
  data?: AdminLeaveApiRecord[];
  pagination?: {
    total?: number;
    total_records?: number;
    total_pages?: number;
    totalPages?: number;
    page?: number;
    limit?: number;
  };
}

export async function fetchAdminLeaves(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<AdminLeavesResponse> {
  const qs = new URLSearchParams();
  if (
    params.status &&
    params.status !== "All" &&
    params.status !== "All Statuses"
  ) {
    qs.set("status", params.status);
  }
  if (params.search && params.search.trim()) {
    qs.set("search", params.search.trim());
  }
  qs.set("page", String(params.page ?? 1));
  qs.set("limit", String(params.limit ?? 10));

  return apiFetch<AdminLeavesResponse>(`/api/leaves/admin?${qs.toString()}`, {
    method: "GET",
  });
}

export async function approveAdminLeave(
  id: string,
  admin_remark?: string
): Promise<{ status?: string; message?: string; data?: AdminLeaveApiRecord }> {
  return apiFetch(`/api/leaves/admin/${encodeURIComponent(id)}/approve`, {
    method: "PUT",
    body: JSON.stringify(admin_remark ? { admin_remark } : {}),
  });
}

export async function rejectAdminLeave(
  id: string,
  rejection_reason: string
): Promise<{ status?: string; message?: string; data?: AdminLeaveApiRecord }> {
  return apiFetch(`/api/leaves/admin/${encodeURIComponent(id)}/reject`, {
    method: "PUT",
    body: JSON.stringify({ rejection_reason }),
  });
}

export async function getWorkflowInstance(instanceId: string | number) {
  return apiFetch(`/api/workflow-engine/instances/${instanceId}`);
}

export async function getClientsByWorkflow(params?: {
  workflow_template_id?: string;
  stage_id?: string;
  stage_status?: string;
}) {
  const search = new URLSearchParams();
  if (params?.workflow_template_id) search.set("workflow_template_id", params.workflow_template_id);
  if (params?.stage_id) search.set("stage_id", params.stage_id);
  if (params?.stage_status) search.set("stage_status", params.stage_status);
  const qs = search.toString();
  return apiFetch(`/api/clients/by-workflow${qs ? `?${qs}` : ""}`);
}
