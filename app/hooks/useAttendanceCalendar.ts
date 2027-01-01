"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AttendanceCalendarApiDay,
  AttendanceCalendarApiResponse,
  fetchAttendanceCalendar,
  getStoredAuth,
} from "../lib/api";

export type AttendanceDayStatus =
  | "Early Login"
  | "Present / On Time"
  | "Late"
  | "Half Day"
  | "Left Early"
  | "Regularized"
  | "Pending Regularization"
  | "Leave"
  | "Holiday"
  | "Week Off"
  | "Absent";

export interface CalendarDayRecord {
  day: number;
  status: AttendanceDayStatus;
  checkIn: string;
  checkOut: string;
  workingHours: string;
}

export interface CalendarSummary {
  present: number;
  late: number;
  onLeave: number;
  absent: number;
  presentPercentage: number;
  expectedDays: number;
  actualDays: number;
  expectedHrs: string;
  completedHrs: string;
}

function normalizeStatus(raw?: string): AttendanceDayStatus {
  const s = (raw || "").trim().toLowerCase().replace(/[_-]+/g, " ");
  if (s.includes("early login")) return "Early Login";
  if (s.includes("half day")) return "Half Day";
  if (s.includes("left early")) return "Left Early";
  if (s.includes("pending")) return "Pending Regularization";
  if (s.includes("regularized")) return "Regularized";
  if (s.includes("week off") || s.includes("weekoff")) return "Week Off";
  if (s.includes("holiday")) return "Holiday";
  if (s.includes("leave")) return "Leave";
  if (s.includes("absent")) return "Absent";
  if (s.includes("late")) return "Late";
  return "Present / On Time";
}

function normalizeDays(
  rawDays: AttendanceCalendarApiDay[] | undefined,
  month: number,
  year: number
): CalendarDayRecord[] {
  if (!rawDays || rawDays.length === 0) return [];
  const daysInMonth = new Date(year, month, 0).getDate();
  const byDay = new Map<number, CalendarDayRecord>();

  rawDays.forEach((item) => {
    let dayNum = item.day;
    if (!dayNum && item.date) {
      const parsed = new Date(item.date);
      if (!Number.isNaN(parsed.getTime())) {
        dayNum = parsed.getDate();
      }
    }
    if (!dayNum || dayNum < 1 || dayNum > daysInMonth) return;

    byDay.set(dayNum, {
      day: dayNum,
      status: normalizeStatus(item.status),
      checkIn: item.checkIn || item.check_in || item.login_time || "—",
      checkOut: item.checkOut || item.check_out || item.logout_time || "—",
      workingHours:
        item.workingHours || item.working_hours || item.work_hours || "0h 00m",
    });
  });

  return Array.from({ length: daysInMonth }, (_, i) => {
    const d = i + 1;
    const existing = byDay.get(d);
    if (existing) return existing;
    const weekday = new Date(year, month - 1, d).getDay();
    return {
      day: d,
      status: weekday === 0 ? "Week Off" : "Absent",
      checkIn: "—",
      checkOut: "—",
      workingHours: "0h 00m",
    };
  });
}

export function useAttendanceCalendar(month: number, year: number) {
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  const query = useQuery<AttendanceCalendarApiResponse, Error>({
    queryKey: ["attendance", "calendar", month, year],
    queryFn: () => fetchAttendanceCalendar(month, year),
    enabled: hasToken,
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  const parsed = useMemo(() => {
    const res = query.data;
    if (!res) {
      return { days: null, summary: null };
    }

    const rawDays =
      res.calendar ??
      res.days ??
      res.records ??
      res.data?.calendar ??
      res.data?.days ??
      res.data?.records;

    const days = normalizeDays(rawDays, month, year);
    const rawSum = res.summary ?? res.data?.summary;

    const presentCount =
      rawSum?.present ??
      rawSum?.present_days ??
      days.filter((d) =>
        [
          "Present / On Time",
          "Early Login",
          "Late",
          "Half Day",
          "Left Early",
          "Regularized",
        ].includes(d.status)
      ).length;

    const lateCount =
      rawSum?.late ??
      rawSum?.late_days ??
      days.filter((d) => d.status === "Late").length;

    const leaveCount =
      rawSum?.on_leave ??
      rawSum?.leave ??
      rawSum?.leave_days ??
      days.filter((d) => d.status === "Leave").length;

    const absentCount =
      rawSum?.absent ??
      rawSum?.absent_days ??
      days.filter((d) => d.status === "Absent").length;

    const expectedDays =
      rawSum?.expected_days ??
      days.filter((d) => d.status !== "Week Off" && d.status !== "Holiday")
        .length;

    const actualDays = rawSum?.actual_days ?? presentCount;
    const pct =
      rawSum?.present_percentage ??
      rawSum?.attendance_percentage ??
      (expectedDays > 0 ? Math.round((actualDays / expectedDays) * 100) : 100);

    const summary: CalendarSummary = {
      present: presentCount,
      late: lateCount,
      onLeave: leaveCount,
      absent: absentCount,
      presentPercentage: Math.min(100, Math.max(0, pct)),
      expectedDays,
      actualDays,
      expectedHrs: rawSum?.expected_hours || rawSum?.expected_hrs || `${expectedDays * 9}h 00m`,
      completedHrs: rawSum?.completed_hours || rawSum?.completed_hrs || "0h 00m",
    };

    return { days, summary };
  }, [query.data, month, year]);

  return {
    days: parsed.days,
    summary: parsed.summary,
    hasToken,
    isLoading: hasToken && query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
