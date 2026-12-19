"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  CalendarOff,
  Search,
  Calendar,
  Eye,
  X,
  LayoutGrid,
  List,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";

type AttendanceStatus = "Present" | "Late" | "Absent" | "On Leave";

interface AttendanceRecord {
  id: string;
  name: string;
  role: string;
  department: string;
  checkIn: string;
  checkOut: string;
  hours: string;
  status: AttendanceStatus;
}

const STATUS_STYLES: Record<AttendanceStatus, string> = {
  Present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Late: "bg-amber-50 text-amber-700 border-amber-200",
  Absent: "bg-rose-50 text-rose-700 border-rose-200",
  "On Leave": "bg-blue-50 text-blue-700 border-blue-200",
};

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function AttendancePage() {
  const { advocates } = useCRM();

  const [selectedDate, setSelectedDate] = useState("2026-12-18");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | AttendanceStatus>(
    "All"
  );
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, AttendanceStatus>
  >({});
  const [detailEmployee, setDetailEmployee] = useState<AttendanceRecord | null>(
    null
  );
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<number>(18);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const records: AttendanceRecord[] = useMemo(() => {
    const defaultStatuses: AttendanceStatus[] = [
      "Present",
      "Present",
      "Late",
      "On Leave",
      "Absent",
    ];
    const checkIns = ["09:15 AM", "09:25 AM", "10:12 AM", "—", "—"];
    const checkOuts = ["06:30 PM", "06:15 PM", "06:45 PM", "—", "—"];
    const hoursList = ["9h 15m", "8h 50m", "8h 33m", "0h 00m", "0h 00m"];

    const advRecords: AttendanceRecord[] = advocates.map((adv, idx) => {
      const status =
        statusOverrides[adv.id] ??
        defaultStatuses[idx % defaultStatuses.length];
      return {
        id: adv.id,
        name: `Adv. ${adv.name}`,
        role: adv.role,
        department: adv.specialization.split("&")[0].trim(),
        checkIn: status === "Absent" || status === "On Leave" ? "—" : checkIns[idx % checkIns.length],
        checkOut: status === "Absent" || status === "On Leave" ? "—" : checkOuts[idx % checkOuts.length],
        hours: status === "Absent" || status === "On Leave" ? "0h 00m" : hoursList[idx % hoursList.length],
        status,
      };
    });

    const staffSeeds: Omit<AttendanceRecord, "status">[] = [
      {
        id: "staff-1",
        name: "Rohan Deshmukh",
        role: "Senior Paralegal",
        department: "Litigation Support",
        checkIn: "09:10 AM",
        checkOut: "06:00 PM",
        hours: "8h 50m",
      },
      {
        id: "staff-2",
        name: "Sneha Kulkarni",
        role: "Court Clerk",
        department: "Filings & Registry",
        checkIn: "10:05 AM",
        checkOut: "06:20 PM",
        hours: "8h 15m",
      },
      {
        id: "staff-3",
        name: "Karan Malhotra",
        role: "Legal Intern",
        department: "Research",
        checkIn: "09:20 AM",
        checkOut: "05:45 PM",
        hours: "8h 25m",
      },
    ];

    const staffDefaultStatuses: AttendanceStatus[] = [
      "Present",
      "Late",
      "Present",
    ];

    const staffRecords: AttendanceRecord[] = staffSeeds.map((s, idx) => ({
      ...s,
      status: statusOverrides[s.id] ?? staffDefaultStatuses[idx],
    }));

    return [...advRecords, ...staffRecords];
  }, [advocates, statusOverrides]);

  const stats = useMemo(() => {
    return {
      total: records.length,
      present: records.filter((r) => r.status === "Present").length,
      late: records.filter((r) => r.status === "Late").length,
      absent: records.filter((r) => r.status === "Absent").length,
      onLeave: records.filter((r) => r.status === "On Leave").length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      const matchesStatus = statusFilter === "All" || r.status === statusFilter;
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [records, search, statusFilter]);

  const employeeCalendarDays = useMemo(() => {
    if (!detailEmployee) return [];
    const daysInMonth = 31; // December 2026
    const seed = detailEmployee.id
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      const dateObj = new Date(2026, 11, day);
      const dayOfWeek = dateObj.getDay(); // 0 = Sun, 6 = Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      if (isWeekend) {
        return {
          day,
          dateStr: `Dec ${day}, 2026`,
          isWeekend: true,
          status: "Weekend" as const,
          login: "—",
          logout: "—",
          hours: "0h 00m",
        };
      }

      const mod = (day + seed) % 10;
      let status: AttendanceStatus = "Present";
      let login = "09:15 AM";
      let logout = "06:15 PM";
      let hours = "9h 00m";

      if (day === 18) {
        status = detailEmployee.status;
        login = detailEmployee.checkIn;
        logout = detailEmployee.checkOut;
        hours = detailEmployee.hours;
      } else if (mod === 3) {
        status = "Late";
        login = "10:15 AM";
        logout = "06:45 PM";
        hours = "8h 30m";
      } else if (mod === 7) {
        status = "On Leave";
        login = "—";
        logout = "—";
        hours = "0h 00m";
      } else if (mod === 9) {
        status = "Absent";
        login = "—";
        logout = "—";
        hours = "0h 00m";
      }

      return {
        day,
        dateStr: `Dec ${day}, 2026`,
        isWeekend: false,
        status,
        login,
        logout,
        hours,
      };
    });
  }, [detailEmployee]);

  const selectedDayDetail = useMemo(
    () =>
      employeeCalendarDays.find((d) => d.day === selectedCalendarDay) ??
      employeeCalendarDays[17],
    [employeeCalendarDays, selectedCalendarDay]
  );

  const monthlyStats = useMemo(() => {
    return {
      workingDays: employeeCalendarDays.filter((d) => !d.isWeekend).length,
      present: employeeCalendarDays.filter((d) => d.status === "Present").length,
      late: employeeCalendarDays.filter((d) => d.status === "Late").length,
      absent: employeeCalendarDays.filter((d) => d.status === "Absent").length,
      onLeave: employeeCalendarDays.filter((d) => d.status === "On Leave").length,
    };
  }, [employeeCalendarDays]);

  const attendanceRate = useMemo(() => {
    if (stats.total === 0) return 0;
    return Math.round(((stats.present + stats.late) / stats.total) * 100);
  }, [stats]);

  return (
    <div className="space-y-6">
      {/* Modern Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E8DFCE] bg-gradient-to-r from-white via-[#FAF7F0] to-[#F5EBD6]/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B26]/30 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#B47B14]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {attendanceRate}% Attendance Rate Today
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Employee Attendance
            </h2>
            <p className="text-sm text-slate-500">
              Daily attendance tracking for advocates, paralegals, and staff
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-[#E8DFCE] bg-white/45 backdrop-blur-2xl py-2 pl-9 pr-3 text-xs font-semibold text-[#14243B] shadow-2xs outline-none focus:border-[#CA8E1F]"
              />
            </div>
            <button
              type="button"
              onClick={() => setStatusOverrides({})}
              className="rounded-xl bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-[#B47B14]"
            >
              Reset Today
            </button>
          </div>
        </div>
      </div>

      {/* 5 KPI Stats Cards: Total, Present, Late, Absent, On Leave */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <button
          type="button"
          onClick={() => setStatusFilter("All")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "All"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14] border border-[#D99B26]/30">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.total}
            </div>
            <div className="text-xs font-medium text-slate-500">Total</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Present")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "Present"
              ? "border-emerald-400 ring-1 ring-emerald-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.present}
            </div>
            <div className="text-xs font-medium text-slate-500">Present</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Late")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "Late"
              ? "border-amber-400 ring-1 ring-amber-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">{stats.late}</div>
            <div className="text-xs font-medium text-slate-500">Late</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Absent")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "Absent"
              ? "border-rose-400 ring-1 ring-rose-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.absent}
            </div>
            <div className="text-xs font-medium text-slate-500">Absent</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("On Leave")}
          className={`col-span-2 sm:col-span-1 flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "On Leave"
              ? "border-blue-400 ring-1 ring-blue-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarOff className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.onLeave}
            </div>
            <div className="text-xs font-medium text-slate-500">On Leave</div>
          </div>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-3 shadow-xs">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employee, role, or department..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-[#CA8E1F] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", "Present", "Late", "Absent", "On Leave"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    statusFilter === tab
                      ? "bg-[#CA8E1F] text-white"
                      : "border border-slate-200 bg-white/45 backdrop-blur-2xl text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "grid"
                  ? "bg-[#CA8E1F] text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "list"
                  ? "bg-[#CA8E1F] text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Attendance Grid / List View */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRecords.map((rec) => (
            <div
              key={rec.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-5 shadow-xs transition hover:-translate-y-0.5 hover:border-[#CA8E1F]/60 hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-xs font-bold text-white">
                      {getInitials(rec.name.replace("Adv. ", ""))}
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-[#14243B]">
                        {rec.name}
                      </h3>
                      <p className="truncate text-xs text-slate-500">
                        {rec.role}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_STYLES[rec.status]
                    }`}
                  >
                    {rec.status}
                  </span>
                </div>

                <p className="mt-2.5 text-xs font-medium text-slate-500">
                  {rec.department}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF7F0] p-3 text-center">
                  <div>
                    <div className="text-[10px] font-medium text-slate-400">
                      Login
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-[#14243B]">
                      {rec.checkIn}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-slate-400">
                      Logout
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-[#14243B]">
                      {rec.checkOut}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium text-slate-400">
                      Hours
                    </div>
                    <div className="mt-0.5 text-xs font-bold text-[#B47B14]">
                      {rec.hours}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDetailEmployee(rec);
                  setSelectedCalendarDay(18);
                }}
                className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-2 text-xs font-semibold text-slate-700 transition hover:border-[#CA8E1F] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <Eye className="h-3.5 w-3.5 text-[#B47B14]" />
                View Details
              </button>
            </div>
          ))}
          {filteredRecords.length === 0 && (
            <div className="col-span-full rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-12 text-center text-sm text-slate-500">
              No employees match the current filter.
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Employee</th>
              <th className="px-4 py-3.5">Department</th>
              <th className="px-4 py-3.5">Login</th>
              <th className="px-4 py-3.5">Logout</th>
              <th className="px-4 py-3.5">Hours</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRecords.map((rec) => (
              <tr key={rec.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-xs font-bold text-white">
                      {getInitials(rec.name.replace("Adv. ", ""))}
                    </div>
                    <div>
                      <div className="font-semibold text-[#14243B]">
                        {rec.name}
                      </div>
                      <div className="text-xs text-slate-500">{rec.role}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-xs text-slate-600">
                  {rec.department}
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-lg bg-slate-100/80 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {rec.checkIn}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <span className="inline-flex items-center rounded-lg bg-slate-100/80 px-2.5 py-1 text-xs font-semibold text-slate-700">
                    {rec.checkOut}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#14243B]">
                      {rec.hours}
                    </span>
                    <div className="hidden sm:block h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          rec.hours === "0h 00m"
                            ? "w-0"
                            : "w-4/5 bg-gradient-to-r from-[#B47B14] to-[#D99B26]"
                        }`}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      STATUS_STYLES[rec.status]
                    }`}
                  >
                    {rec.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setDetailEmployee(rec);
                      setSelectedCalendarDay(18);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-[#CA8E1F] hover:bg-[#FAF7F0] hover:text-[#14243B]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#B47B14]" />
                    View Details
                  </button>
                </td>
              </tr>
            ))}
            {filteredRecords.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-sm text-slate-500"
                >
                  No employees match the current filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}

      {/* Employee Attendance Calendar & Details Dialog */}
      {detailEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setDetailEmployee(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dialog Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAF7F0] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-sm font-bold text-white">
                  {getInitials(detailEmployee.name.replace("Adv. ", ""))}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#14243B]">
                    {detailEmployee.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {detailEmployee.role} • {detailEmployee.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailEmployee(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/45 backdrop-blur-2xl hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Monthly Stats Summary */}
            <div className="grid grid-cols-2 gap-2 border-b border-slate-100 bg-white/45 backdrop-blur-2xl px-4 py-3 sm:grid-cols-5 sm:px-6">
              <div className="rounded-xl border border-slate-200 bg-[#FAF7F0] px-3 py-2 text-center">
                <div className="text-base font-bold text-[#14243B]">
                  {monthlyStats.workingDays}
                </div>
                <div className="text-[11px] font-medium text-slate-500">
                  Working Days
                </div>
              </div>
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 px-3 py-2 text-center">
                <div className="text-base font-bold text-emerald-700">
                  {monthlyStats.present}
                </div>
                <div className="text-[11px] font-medium text-emerald-600">
                  Present
                </div>
              </div>
              <div className="rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2 text-center">
                <div className="text-base font-bold text-amber-700">
                  {monthlyStats.late}
                </div>
                <div className="text-[11px] font-medium text-amber-600">
                  Late
                </div>
              </div>
              <div className="rounded-xl border border-rose-100 bg-rose-50/70 px-3 py-2 text-center">
                <div className="text-base font-bold text-rose-700">
                  {monthlyStats.absent}
                </div>
                <div className="text-[11px] font-medium text-rose-600">
                  Absent
                </div>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-center">
                <div className="text-base font-bold text-blue-700">
                  {monthlyStats.onLeave}
                </div>
                <div className="text-[11px] font-medium text-blue-600">
                  On Leave
                </div>
              </div>
            </div>

            {/* Dialog Body */}
            <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-12">
              {/* Left: Monthly Calendar */}
              <div className="md:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-[#14243B]">
                    December 2026
                  </h4>
                  <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Present
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Late
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-rose-500" />
                      Absent
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      Leave
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-slate-400 mb-1.5">
                  <div>Sun</div>
                  <div>Mon</div>
                  <div>Tue</div>
                  <div>Wed</div>
                  <div>Thu</div>
                  <div>Fri</div>
                  <div>Sat</div>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {/* Dec 1, 2026 is Tuesday (offset 2) */}
                  <div />
                  <div />
                  {employeeCalendarDays.map((d) => {
                    const isSelected = d.day === selectedCalendarDay;
                    const dotColor =
                      d.status === "Present"
                        ? "bg-emerald-500"
                        : d.status === "Late"
                        ? "bg-amber-500"
                        : d.status === "Absent"
                        ? "bg-rose-500"
                        : d.status === "On Leave"
                        ? "bg-blue-500"
                        : "bg-slate-300";

                    return (
                      <button
                        key={d.day}
                        type="button"
                        onClick={() => setSelectedCalendarDay(d.day)}
                        className={`flex flex-col items-center justify-center rounded-xl border py-2 text-xs font-semibold transition ${
                          isSelected
                            ? "border-[#CA8E1F] bg-[#FAF7F0] text-[#14243B] ring-1 ring-[#CA8E1F]"
                            : d.isWeekend
                            ? "border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200"
                            : "border-slate-200 bg-white/45 backdrop-blur-2xl text-slate-700 hover:border-[#CA8E1F]/60"
                        }`}
                      >
                        <span>{d.day}</span>
                        <span
                          className={`mt-1 h-1.5 w-1.5 rounded-full ${dotColor}`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Selected Date Timing & Working Hours */}
              <div className="md:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAF7F0]/60 p-4">
                {selectedDayDetail && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          Selected Date
                        </p>
                        <p className="text-sm font-bold text-[#14243B]">
                          {selectedDayDetail.dateStr}
                        </p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          selectedDayDetail.status === "Weekend"
                            ? "bg-slate-100 text-slate-600 border-slate-200"
                            : STATUS_STYLES[selectedDayDetail.status]
                        }`}
                      >
                        {selectedDayDetail.status}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl bg-white/45 backdrop-blur-2xl p-3 border border-slate-200/80">
                        <span className="text-xs font-medium text-slate-500">
                          Login Time
                        </span>
                        <span className="text-sm font-bold text-[#14243B]">
                          {selectedDayDetail.login}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white/45 backdrop-blur-2xl p-3 border border-slate-200/80">
                        <span className="text-xs font-medium text-slate-500">
                          Logout Time
                        </span>
                        <span className="text-sm font-bold text-[#14243B]">
                          {selectedDayDetail.logout}
                        </span>
                      </div>
                      <div className="flex items-center justify-between rounded-xl bg-white/45 backdrop-blur-2xl p-3 border border-slate-200/80">
                        <span className="text-xs font-medium text-slate-500">
                          Working Hours
                        </span>
                        <span className="text-sm font-bold text-[#B47B14]">
                          {selectedDayDetail.hours}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setDetailEmployee(null)}
                  className="mt-4 w-full rounded-xl bg-[#CA8E1F] py-2 text-xs font-semibold text-white transition hover:bg-[#B47B14]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
