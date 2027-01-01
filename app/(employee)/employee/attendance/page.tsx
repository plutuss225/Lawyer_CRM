"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Clock,
  CheckCircle2,
  Watch,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  AttendanceDayStatus,
  CalendarDayRecord,
  useAttendanceCalendar,
} from "@/app/hooks/useAttendanceCalendar";

type DayRecord = CalendarDayRecord;

const CELL_STYLES: Record<AttendanceDayStatus, string> = {
  "Early Login": "bg-teal-50 text-teal-700 hover:bg-teal-100/80",
  "Present / On Time": "bg-emerald-50/90 text-emerald-700 hover:bg-emerald-100/80",
  Late: "bg-amber-50 text-amber-700 hover:bg-amber-100/80",
  "Half Day": "bg-cyan-50 text-cyan-700 hover:bg-cyan-100/80",
  "Left Early": "bg-rose-50/80 text-rose-600 hover:bg-rose-100/80",
  Regularized: "bg-blue-50 text-blue-700 hover:bg-blue-100/80",
  "Pending Regularization": "bg-yellow-50 text-[#B47B14] hover:bg-yellow-100/80",
  Leave: "bg-indigo-50 text-indigo-700 hover:bg-indigo-100/80",
  Holiday: "bg-pink-50 text-pink-700 hover:bg-pink-100/80",
  "Week Off": "bg-purple-50 text-purple-700 hover:bg-purple-100/80",
  Absent: "bg-red-50 text-red-700 hover:bg-red-100/80",
};

const BADGE_STYLES: Record<AttendanceDayStatus, string> = {
  "Early Login": "bg-teal-50 text-teal-700 border-teal-200",
  "Present / On Time": "bg-emerald-50 text-emerald-700 border-emerald-200",
  Late: "bg-amber-50 text-amber-700 border-amber-200",
  "Half Day": "bg-cyan-50 text-cyan-700 border-cyan-200",
  "Left Early": "bg-rose-50 text-rose-600 border-rose-200",
  Regularized: "bg-blue-50 text-blue-700 border-blue-200",
  "Pending Regularization": "bg-yellow-50 text-[#B47B14] border-amber-200",
  Leave: "bg-indigo-50 text-indigo-700 border-indigo-200",
  Holiday: "bg-pink-50 text-pink-700 border-pink-200",
  "Week Off": "bg-purple-50 text-purple-700 border-purple-200",
  Absent: "bg-red-50 text-red-700 border-red-200",
};

const LEGEND_ITEMS: Array<{ label: AttendanceDayStatus; dotClass: string }> = [
  { label: "Early Login", dotClass: "border-teal-400 bg-teal-100" },
  { label: "Present / On Time", dotClass: "border-emerald-400 bg-emerald-100" },
  { label: "Late", dotClass: "border-amber-400 bg-amber-100" },
  { label: "Half Day", dotClass: "border-cyan-400 bg-cyan-100" },
  { label: "Left Early", dotClass: "border-rose-400 bg-rose-100" },
  { label: "Regularized", dotClass: "border-blue-400 bg-blue-100" },
  { label: "Pending Regularization", dotClass: "border-yellow-500 bg-yellow-100" },
  { label: "Leave", dotClass: "border-indigo-400 bg-indigo-100" },
  { label: "Holiday", dotClass: "border-pink-400 bg-pink-100" },
  { label: "Week Off", dotClass: "border-purple-400 bg-purple-100" },
  { label: "Absent", dotClass: "border-red-400 bg-red-100" },
];

const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function EmployeeAttendancePage() {
  const router = useRouter();
  const detailCardRef = useRef<HTMLDivElement | null>(null);
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [month, setMonth] = useState(12);
  const [year, setYear] = useState(2026);
  const [selectedDayNum, setSelectedDayNum] = useState(1);

  const selectedMonth = `${MONTH_NAMES[month - 1]} ${year}`;

  const {
    days: apiDays,
    summary,
    isLoading,
    isError,
    error,
  } = useAttendanceCalendar(month, year);

  const records = useMemo(() => apiDays ?? [], [apiDays]);

  const selectedDay = useMemo<DayRecord | null>(
    () => records.find((r) => r.day === selectedDayNum) || records[0] || null,
    [records, selectedDayNum]
  );

  const leadingEmptyDays = new Date(year, month - 1, 1).getDay();

  const handlePrevMonth = () => {
    if (month === 1) {
      setMonth(12);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
    setSelectedDayNum(1);
  };

  const handleNextMonth = () => {
    if (month === 12) {
      setMonth(1);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
    setSelectedDayNum(1);
  };

  const handleSelectFromList = (rec: DayRecord) => {
    setSelectedDayNum(rec.day);
    setViewMode("calendar");
    requestAnimationFrame(() => {
      detailCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    });
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 animate-reveal">
      {/* Left / Main Column: Header + Month Selector + Calendar */}
      <div className="lg:col-span-7 space-y-3.5">
        {/* Attendance History Header Card with Back Arrow */}
        <div className="flex items-center justify-between gap-3 rounded-3xl border border-[#E8DFCE] bg-white/90 px-4 py-3.5 shadow-xs backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (viewMode === "list") {
                  setViewMode("calendar");
                } else {
                  router.back();
                }
              }}
              aria-label="Back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#14243B] transition hover:border-[#B47B14] hover:text-[#B47B14]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#14243B]">
                Attendance History
              </h1>
              <p className="text-xs text-slate-500">
                View your monthly attendance records
              </p>
            </div>
          </div>

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 border border-[#D99B26]/30 text-[#B47B14]">
            <Calendar className="h-5 w-5" />
          </div>
        </div>

        {/* Segmented Calendar | List Toggle */}
        <div className="grid grid-cols-2 rounded-2xl border border-slate-200/80 bg-slate-100/80 p-1">
          <button
            type="button"
            onClick={() => setViewMode("calendar")}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              viewMode === "calendar"
                ? "bg-white text-[#B47B14] shadow-xs"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            Calendar
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`rounded-xl py-2 text-xs font-semibold transition ${
              viewMode === "list"
                ? "bg-white text-[#B47B14] shadow-xs"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            List
          </button>
        </div>

        {/* Month Selector Bar */}
        <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white/90 px-3 py-2.5 shadow-xs backdrop-blur-xl">
          <button
            type="button"
            onClick={handlePrevMonth}
            aria-label="Previous month"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-[#B47B14] transition hover:bg-amber-100"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <div className="relative flex items-center gap-1">
            <select
              value={month}
              onChange={(e) => {
                setMonth(Number(e.target.value));
                setSelectedDayNum(1);
              }}
              aria-label="Select Month"
              className="appearance-none bg-transparent py-1 pl-2 pr-6 text-sm font-bold text-[#14243B] outline-none cursor-pointer"
            >
              {MONTH_NAMES.map((name, idx) => (
                <option key={name} value={idx + 1}>
                  {name} {year}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-0.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14243B]" />
          </div>

          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Next month"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 text-[#B47B14] transition hover:bg-amber-100"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {isLoading && (
          <div className="flex items-center gap-2 rounded-2xl border border-[#E8DFCE] bg-white/90 px-4 py-3 text-xs font-medium text-[#14243B] shadow-xs">
            <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            <span>Loading {selectedMonth} attendance calendar...</span>
          </div>
        )}

        {isError && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>
              {error?.message || "Failed to load monthly attendance calendar."}
            </span>
          </div>
        )}

        {/* Calendar or List View */}
        {viewMode === "calendar" ? (
          <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-4 sm:p-5 shadow-xs backdrop-blur-xl">
            {/* Weekday Headers */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500">
              {WEEKDAYS_SHORT.map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>

            {records.length === 0 && !isLoading ? (
              <div className="py-10 text-center text-xs text-slate-500">
                No attendance records available for {selectedMonth}.
              </div>
            ) : (
              <div className="mt-2 grid grid-cols-7 gap-2 justify-items-center">
                {Array.from({ length: leadingEmptyDays }).map((_, idx) => (
                  <div
                    key={`empty-${idx}`}
                    className="h-10 w-10 rounded-full bg-slate-50/70"
                  />
                ))}

                {records.map((rec) => {
                  const isSelected = selectedDay?.day === rec.day;
                  return (
                    <button
                      key={rec.day}
                      type="button"
                      onClick={() => setSelectedDayNum(rec.day)}
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold transition ${
                        isSelected
                          ? "bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-white shadow-md ring-2 ring-[#D99B26]/40 ring-offset-1"
                          : CELL_STYLES[rec.status]
                      }`}
                    >
                      {rec.day}
                    </button>
                  );
                })}
              </div>
            )}

            {/* All 11 Status Legend Items */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-slate-100 pt-3.5 text-[11px] font-medium text-slate-600">
              {LEGEND_ITEMS.map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5"
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full border ${item.dotClass}`}
                  />
                  {item.label}
                </span>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {records.length === 0 && !isLoading ? (
              <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-8 text-center text-xs text-slate-500">
                No attendance records available for {selectedMonth}.
              </div>
            ) : (
              [...records].reverse().map((rec) => {
                const weekdayIdx = new Date(year, month - 1, rec.day).getDay();
                const weekdayLabel = WEEKDAYS_SHORT[weekdayIdx];
                const isSelected = selectedDay?.day === rec.day;

                return (
                  <button
                    key={rec.day}
                    type="button"
                    onClick={() => handleSelectFromList(rec)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border bg-white/90 px-4 py-3 text-left shadow-xs backdrop-blur-xl transition ${
                      isSelected
                        ? "border-[#D99B26] ring-1 ring-[#D99B26]/40 bg-amber-50/40"
                        : "border-[#E8DFCE] hover:border-[#B47B14]"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FAF7F0] border border-[#E8DFCE]">
                        <span className="text-[10px] font-medium text-slate-500">
                          {weekdayLabel}
                        </span>
                        <span className="text-base font-bold text-[#B47B14] leading-tight">
                          {rec.day}
                        </span>
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#14243B]">
                          {selectedMonth}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {rec.checkIn === "—"
                            ? "No punch recorded"
                            : `${rec.checkIn} – ${rec.checkOut}`}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${BADGE_STYLES[rec.status]}`}
                    >
                      {rec.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Right / Bottom Column: Monthly Summary + Selected Day Details */}
      <div ref={detailCardRef} className="lg:col-span-5 h-fit space-y-4">
        {/* Monthly Attendance Summary */}
        {summary && (
          <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-5 shadow-xs backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#14243B]">
                Monthly Summary ({selectedMonth})
              </h2>
              <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                {summary.presentPercentage}% Present
              </span>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3">
                <div className="text-[10px] font-medium text-slate-500">
                  Present
                </div>
                <div className="mt-0.5 text-lg font-bold text-emerald-600">
                  {summary.present} Days
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3">
                <div className="text-[10px] font-medium text-slate-500">
                  Late
                </div>
                <div className="mt-0.5 text-lg font-bold text-[#B47B14]">
                  {summary.late} Days
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3">
                <div className="text-[10px] font-medium text-slate-500">
                  On Leave
                </div>
                <div className="mt-0.5 text-lg font-bold text-indigo-600">
                  {summary.onLeave} Days
                </div>
              </div>
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3">
                <div className="text-[10px] font-medium text-slate-500">
                  Absent
                </div>
                <div className="mt-0.5 text-lg font-bold text-rose-600">
                  {summary.absent} Days
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Day Details */}
        {selectedDay && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="text-base font-bold text-[#14243B]">
                {String(selectedDay.day).padStart(2, "0")} {selectedMonth}
              </h2>
              <Link
                href="/employee/history"
                className="text-xs font-semibold text-[#B47B14] hover:underline"
              >
                View Details
              </Link>
            </div>

            <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-5 shadow-xs backdrop-blur-xl space-y-4">
              {/* Login In */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-600">
                    Login In
                  </span>
                </div>
                <span className="text-sm font-bold text-[#14243B] text-right">
                  {selectedDay.checkIn === "—"
                    ? "—"
                    : `${String(selectedDay.day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}, ${selectedDay.checkIn}`}
                </span>
              </div>

              {/* Logout */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100/80 text-rose-500">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-600">
                    Logout
                  </span>
                </div>
                <span className="text-sm font-bold text-[#14243B] text-right">
                  {selectedDay.checkOut === "—"
                    ? "—"
                    : `${String(selectedDay.day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}, ${selectedDay.checkOut}`}
                </span>
              </div>

              {/* Work Hours */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100/80 text-[#B47B14]">
                    <Clock className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-600">
                    Work Hours
                  </span>
                </div>
                <span className="text-sm font-bold text-[#14243B]">
                  {selectedDay.workingHours}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Watch className="h-5 w-5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-600">
                    Status
                  </span>
                </div>
                <span
                  className={`rounded-full border px-3 py-1 text-xs font-bold ${BADGE_STYLES[selectedDay.status]}`}
                >
                  {selectedDay.status}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
