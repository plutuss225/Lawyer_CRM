"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  CheckCircle2,
  Clock,
  Watch,
  MapPin,
  FileEdit,
} from "lucide-react";

interface DayDetail {
  day: number;
  dateLabel: string;
  loginText: string;
  logoutText: string;
  totalHours: string;
  overtime: string;
  status: string;
  statusColor: string;
  location: string;
}

const DECEMBER_DETAILS: DayDetail[] = Array.from({ length: 31 }, (_, i) => {
  const d = i + 1;
  const dd = String(d).padStart(2, "0");
  const weekday = new Date(2026, 11, d).getDay();

  if (d === 30) {
    return {
      day: d,
      dateLabel: `${dd} Dec 2026`,
      loginText: `${dd}/12/2026, 09:52 AM`,
      logoutText: "--:-- ---",
      totalHours: "05h 40m",
      overtime: "00h 00m",
      status: "Working",
      statusColor: "text-emerald-600",
      location: "Office",
    };
  }
  if (weekday === 0) {
    return {
      day: d,
      dateLabel: `${dd} Dec 2026`,
      loginText: "--:-- ---",
      logoutText: "--:-- ---",
      totalHours: "00h 00m",
      overtime: "00h 00m",
      status: "Week Off",
      statusColor: "text-purple-600",
      location: "—",
    };
  }
  if (d === 12 || d === 26) {
    return {
      day: d,
      dateLabel: `${dd} Dec 2026`,
      loginText: `${dd}/12/2026, 10:25 AM`,
      logoutText: `${dd}/12/2026, 07:05 PM`,
      totalHours: "08h 40m",
      overtime: "00h 00m",
      status: "Late",
      statusColor: "text-[#B47B14]",
      location: "Office",
    };
  }
  return {
    day: d,
    dateLabel: `${dd} Dec 2026`,
    loginText: `${dd}/12/2026, 09:15 AM`,
    logoutText: `${dd}/12/2026, 06:30 PM`,
    totalHours: "09h 15m",
    overtime: "00h 15m",
    status: "Present / On Time",
    statusColor: "text-emerald-600",
    location: "Office",
  };
});

export default function EmployeeHistoryPage() {
  const router = useRouter();
  const [dayIndex, setDayIndex] = useState(29); // 30 Dec 2026

  const detail = DECEMBER_DETAILS[dayIndex];

  return (
    <div className="mx-auto max-w-lg space-y-4 animate-reveal">
      {/* Top Bar: Back Arrow + Attendance Details */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/90 text-[#14243B] shadow-2xs transition hover:border-[#B47B14] hover:text-[#B47B14]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <h1 className="text-base font-bold text-[#14243B]">
          Attendance Details
        </h1>

        <div className="w-9" />
      </div>

      {/* Date Stepper Bar */}
      <div className="flex items-center justify-between rounded-2xl border border-[#E8DFCE] bg-white/90 px-4 py-3 shadow-xs backdrop-blur-xl">
        <button
          type="button"
          disabled={dayIndex === 0}
          onClick={() => setDayIndex((i) => Math.max(0, i - 1))}
          aria-label="Previous day"
          className="rounded-lg p-1 text-slate-600 transition hover:bg-amber-50 hover:text-[#B47B14] disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 text-sm font-bold text-[#14243B]">
          <span>{detail.dateLabel}</span>
          <Calendar className="h-4 w-4 text-[#B47B14]" />
        </div>

        <button
          type="button"
          disabled={dayIndex === DECEMBER_DETAILS.length - 1}
          onClick={() =>
            setDayIndex((i) => Math.min(DECEMBER_DETAILS.length - 1, i + 1))
          }
          aria-label="Next day"
          className="rounded-lg p-1 text-slate-600 transition hover:bg-amber-50 hover:text-[#B47B14] disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Main Details Card */}
      <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-5 shadow-xs backdrop-blur-xl divide-y divide-slate-100">
        {/* Login In */}
        <div className="flex items-start justify-between gap-3 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Login In</p>
              <p className="mt-1 text-sm font-bold text-[#14243B]">
                {detail.loginText}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B47B14]">
            {detail.location}
            <MapPin className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Logout */}
        <div className="flex items-start justify-between gap-3 py-4">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100/80 text-rose-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Logout</p>
              <p className="mt-1 text-sm font-bold text-[#14243B]">
                {detail.logoutText}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B47B14]">
            {detail.location}
            <MapPin className="h-3.5 w-3.5" />
          </span>
        </div>

        {/* Total Hours */}
        <div className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-100/80 text-sky-600">
              <Clock className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-slate-600">
              Total Hours
            </span>
          </div>
          <span className="text-sm font-bold text-[#14243B]">
            {detail.totalHours}
          </span>
        </div>

        {/* Overtime */}
        <div className="flex items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100/80 text-[#B47B14]">
              <Clock className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-slate-600">
              Overtime
            </span>
          </div>
          <span className="text-sm font-bold text-[#14243B]">
            {detail.overtime}
          </span>
        </div>

        {/* Status */}
        <div className="flex items-center justify-between gap-3 pt-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
              <Watch className="h-5 w-5" />
            </div>
            <span className="text-sm font-semibold text-slate-600">
              Status
            </span>
          </div>
          <span className={`text-sm font-bold ${detail.statusColor}`}>
            {detail.status}
          </span>
        </div>
      </div>

      {/* Regularize Attendance CTA */}
      <div className="flex justify-center pt-1">
        <Link
          href="/employee/regularization"
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-7 py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]"
        >
          <FileEdit className="h-4 w-4" />
          Regularize Attendance
        </Link>
      </div>
    </div>
  );
}
