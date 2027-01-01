"use client";

import React, { useMemo, useState } from "react";
import {
  Users,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Calendar,
  Eye,
  X,
  LayoutGrid,
  List,
  Loader2,
  AlertCircle,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import {
  AdminAttendanceRecord,
  AdminAttendanceStatus,
  useAdminAttendance,
} from "../hooks/useAdminAttendance";

const STATUS_OPTIONS: Array<"All" | AdminAttendanceStatus> = [
  "All",
  "Present",
  "Late",
  "Half Day",
  "Absent",
  "Regularized",
];

const STATUS_STYLES: Record<AdminAttendanceStatus, string> = {
  Present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Late: "bg-amber-50 text-amber-700 border-amber-200",
  "Half Day": "bg-cyan-50 text-cyan-700 border-cyan-200",
  Absent: "bg-rose-50 text-rose-700 border-rose-200",
  Regularized: "bg-blue-50 text-blue-700 border-blue-200",
};

function getInitials(name: string) {
  return name
    .replace(/^Adv\.\s+/i, "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function AttendancePage() {
  const [selectedDate, setSelectedDate] = useState("");
  const [userIdFilter, setUserIdFilter] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "All" | AdminAttendanceStatus
  >("All");
  const [detailEmployee, setDetailEmployee] =
    useState<AdminAttendanceRecord | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const { records, isLoading, isFetching, isError, error } =
    useAdminAttendance({
      date: selectedDate,
      userId: userIdFilter.trim(),
      status: statusFilter,
    });

  const stats = useMemo(() => {
    return {
      total: records.length,
      present: records.filter((r) => r.status === "Present").length,
      late: records.filter((r) => r.status === "Late").length,
      halfDay: records.filter((r) => r.status === "Half Day").length,
      absent: records.filter((r) => r.status === "Absent").length,
      regularized: records.filter((r) => r.status === "Regularized").length,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.role.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.userId.toLowerCase().includes(q)
    );
  }, [records, search]);

  const attendanceRate = useMemo(() => {
    if (stats.total === 0) return 0;
    return Math.round(
      ((stats.present + stats.late + stats.regularized + stats.halfDay) /
        stats.total) *
        100
    );
  }, [stats]);

  const handleResetFilters = () => {
    setSelectedDate("");
    setUserIdFilter("");
    setStatusFilter("All");
    setSearch("");
  };

  return (
    <div className="space-y-6">
      {/* Modern Hero Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E8DFCE] bg-gradient-to-r from-white via-[#FAF7F0] to-[#F5EBD6]/70 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D99B26]/30 bg-white/80 px-3 py-1 text-[11px] font-semibold text-[#B47B14]">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              {attendanceRate}% Attendance Rate
              {isFetching && (
                <Loader2 className="ml-1 h-3 w-3 animate-spin text-[#B47B14]" />
              )}
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Employee Attendance
            </h2>
            <p className="text-sm text-slate-500">
              Organization-wide attendance tracking for advocates, paralegals, and staff
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
              <input
                type="date"
                aria-label="Filter by date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border border-[#E8DFCE] bg-white/75 backdrop-blur-2xl py-2 pl-9 pr-3 text-xs font-semibold text-[#14243B] shadow-2xs outline-none focus:border-[#CA8E1F]"
              />
            </div>

            <div className="relative">
              <UserCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
              <input
                type="text"
                aria-label="Filter by User ID"
                value={userIdFilter}
                onChange={(e) => setUserIdFilter(e.target.value)}
                placeholder="Employee ID (user_id)"
                className="w-44 rounded-xl border border-[#E8DFCE] bg-white/75 backdrop-blur-2xl py-2 pl-9 pr-3 text-xs font-semibold text-[#14243B] placeholder:text-slate-400 shadow-2xs outline-none focus:border-[#CA8E1F]"
              />
            </div>

            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-[#B47B14]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Cards: Total, Present, Late, Half Day, Absent, Regularized */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => setStatusFilter("All")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "All"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14] border border-[#D99B26]/30">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">{stats.total}</div>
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">{stats.late}</div>
            <div className="text-xs font-medium text-slate-500">Late</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Half Day")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "Half Day"
              ? "border-cyan-400 ring-1 ring-cyan-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">
              {stats.halfDay}
            </div>
            <div className="text-xs font-medium text-slate-500">Half Day</div>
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
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">
              {stats.absent}
            </div>
            <div className="text-xs font-medium text-slate-500">Absent</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setStatusFilter("Regularized")}
          className={`flex items-center gap-3 rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            statusFilter === "Regularized"
              ? "border-blue-400 ring-1 ring-blue-200"
              : "border-slate-200"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xl font-bold text-[#14243B]">
              {stats.regularized}
            </div>
            <div className="text-xs font-medium text-slate-500">Regularized</div>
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
            placeholder="Search employee name, email, role, or ID..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-[#CA8E1F] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((tab) => (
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
            ))}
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

      {/* Loading & Error States */}
      {isLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#E8DFCE] bg-white/80 py-12 text-sm font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
          <span>Loading organization attendance records...</span>
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            {error?.message || "Failed to load organization attendance records."}
          </span>
        </div>
      )}

      {/* Attendance Grid / List View */}
      {!isLoading && !isError && (
        viewMode === "grid" ? (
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
                        {getInitials(rec.name)}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#14243B]">
                          {rec.name}
                        </h3>
                        <p className="truncate text-xs text-slate-500">
                          {rec.role} {rec.userId ? `• ID: ${rec.userId}` : ""}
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

                  <div className="mt-2.5 flex items-center justify-between text-xs font-medium text-slate-500">
                    <span className="truncate">{rec.department}</span>
                    <span className="shrink-0 text-[#14243B]">{rec.date}</span>
                  </div>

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
                  onClick={() => setDetailEmployee(rec)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-2 text-xs font-semibold text-slate-700 transition hover:border-[#CA8E1F] hover:bg-[#FAF7F0] hover:text-[#14243B]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#B47B14]" />
                  View Details
                </button>
              </div>
            ))}
            {filteredRecords.length === 0 && (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-12 text-center text-sm text-slate-500">
                No attendance records found
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Employee</th>
                  <th className="px-4 py-3.5">Date</th>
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
                          {getInitials(rec.name)}
                        </div>
                        <div>
                          <div className="font-semibold text-[#14243B]">
                            {rec.name}
                          </div>
                          <div className="text-xs text-slate-500">
                            {rec.role} {rec.userId ? `• ID: ${rec.userId}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                      {rec.date}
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
                    <td className="px-4 py-3.5 text-xs font-semibold text-[#14243B]">
                      {rec.hours}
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
                        onClick={() => setDetailEmployee(rec)}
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
                      No attendance records found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Employee Attendance Details Dialog */}
      {detailEmployee && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setDetailEmployee(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-sm font-bold text-white">
                  {getInitials(detailEmployee.name)}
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
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-[#E8DFCE] bg-[#FAF7F0] p-4 text-xs">
              <div>
                <span className="text-slate-500">Employee ID</span>
                <p className="mt-0.5 font-semibold text-[#14243B]">
                  {detailEmployee.userId}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Date</span>
                <p className="mt-0.5 font-semibold text-[#14243B]">
                  {detailEmployee.date}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Login Time</span>
                <p className="mt-0.5 font-semibold text-[#14243B]">
                  {detailEmployee.checkIn}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Logout Time</span>
                <p className="mt-0.5 font-semibold text-[#14243B]">
                  {detailEmployee.checkOut}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Working Hours</span>
                <p className="mt-0.5 font-semibold text-[#B47B14]">
                  {detailEmployee.hours}
                </p>
              </div>
              <div>
                <span className="text-slate-500">Status</span>
                <p className="mt-0.5">
                  <span
                    className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_STYLES[detailEmployee.status]
                    }`}
                  >
                    {detailEmployee.status}
                  </span>
                </p>
              </div>
              {detailEmployee.email && (
                <div className="col-span-2">
                  <span className="text-slate-500">Email</span>
                  <p className="mt-0.5 font-medium text-[#14243B]">
                    {detailEmployee.email}
                  </p>
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setDetailEmployee(null)}
                className="rounded-xl bg-[#14243B] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D3557]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
