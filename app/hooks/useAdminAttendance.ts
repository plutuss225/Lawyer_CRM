"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AdminAttendanceApiRecord,
  AdminAttendanceApiResponse,
  fetchAdminAttendance,
  getStoredAuth,
} from "../lib/api";

export type AdminAttendanceStatus =
  | "Present"
  | "Late"
  | "Half Day"
  | "Absent"
  | "Regularized";

export interface AdminAttendanceRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  department: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: AdminAttendanceStatus;
}

function normalizeStatus(raw?: string): AdminAttendanceStatus {
  const s = (raw || "").trim().toLowerCase().replace(/[_-]+/g, " ");
  if (s.includes("half")) return "Half Day";
  if (s.includes("regular")) return "Regularized";
  if (s.includes("absent")) return "Absent";
  if (s.includes("late")) return "Late";
  return "Present";
}

function formatDateDisplay(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function extractRows(res?: AdminAttendanceApiResponse): AdminAttendanceApiRecord[] {
  if (!res) return [];
  if (Array.isArray(res)) return res;
  if (Array.isArray(res.records)) return res.records;
  if (Array.isArray(res.attendance)) return res.attendance;
  if (Array.isArray(res.data)) return res.data;
  if (res.data && !Array.isArray(res.data)) {
    if (Array.isArray(res.data.records)) return res.data.records;
    if (Array.isArray(res.data.attendance)) return res.data.attendance;
  }
  return [];
}

export function useAdminAttendance(filters: {
  date?: string;
  userId?: string;
  status?: string;
}) {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  const query = useQuery<AdminAttendanceApiResponse, Error>({
    queryKey: [
      "attendance",
      "admin",
      filters.date || "",
      filters.userId || "",
      filters.status || "All",
    ],
    queryFn: () =>
      fetchAdminAttendance({
        date: filters.date || undefined,
        user_id: filters.userId || undefined,
        status: filters.status && filters.status !== "All" ? filters.status : undefined,
      }),
    enabled: hasToken,
    retry: false,
    staleTime: 60 * 1000,
  });

  const records = useMemo<AdminAttendanceRecord[]>(() => {
    const rows = extractRows(query.data);
    return rows.map((row, idx) => {
      const userId = String(
        row.user_id ?? row.employee_id ?? row.user?.id ?? row.id ?? idx + 1
      );
      const name =
        row.employee_name ||
        row.full_name ||
        row.name ||
        row.user?.full_name ||
        row.user?.name ||
        `Employee #${userId}`;
      const email = row.email || row.user?.email || "";
      const role = row.role || row.designation || row.user?.role || "Staff";
      const department =
        row.department || row.user?.department || "Legal Practice";
      const date = formatDateDisplay(row.date || row.attendance_date);
      const checkIn = row.checkIn || row.check_in || row.login_time || "—";
      const checkOut = row.checkOut || row.check_out || row.logout_time || "—";
      const hours =
        row.hours || row.workingHours || row.working_hours || row.work_hours || "—";

      return {
        id: String(row.id ?? `${userId}-${idx}`),
        userId,
        name,
        email,
        role,
        department,
        date,
        checkIn,
        checkOut,
        hours,
        status: normalizeStatus(row.status),
      };
    });
  }, [query.data]);

  return {
    records,
    hasToken,
    isLoading: hasToken && query.isLoading,
    isFetching: hasToken && query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
