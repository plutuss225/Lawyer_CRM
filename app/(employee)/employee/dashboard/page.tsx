"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  CalendarOff,
  FileText,
  MapPin,
  CheckCircle2,
  LogIn,
  LogOut,
  BarChart2,
  Scale,
  Loader2,
  Navigation,
  AlertCircle,
} from "lucide-react";
import { useAuthMe } from "@/app/hooks/useAuthMe";
import { useAttendanceCalendar } from "@/app/hooks/useAttendanceCalendar";
import { useFieldLocation } from "@/app/hooks/useFieldLocation";

export default function EmployeeDashboardPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const { adminUser } = useAuthMe();
  const { summary: apiSummary, isLoading: summaryLoading } =
    useAttendanceCalendar(12, 2026);
  const {
    sendLiveLocation,
    isLocating,
    isSending,
    isBusy: locationBusy,
    isSuccess: locationSaved,
    lastLocation,
    lastResponse: locationResponse,
    error: locationError,
  } = useFieldLocation();

  const summary = apiSummary ?? {
    present: 26,
    late: 6,
    onLeave: 0,
    absent: 0,
    presentPercentage: 100,
    expectedDays: 27,
    actualDays: 26,
    expectedHrs: "243h 00m",
    completedHrs: "282h 14m",
  };

  const handleToggleStatus = () => {
    const next = !isLoggedIn;
    setIsLoggedIn(next);
    setToast(next ? "Logged in for today's shift." : "Logged out successfully.");
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="space-y-4 animate-reveal">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Greeting Banner with Gold Accent & Subtle Scales Watermark */}
      <div className="relative overflow-hidden rounded-3xl border border-[#E8DFCE] bg-white/90 px-5 py-4 shadow-xs backdrop-blur-xl">
        <div className="pointer-events-none absolute -right-4 -bottom-5 h-24 w-36 rounded-tl-full bg-gradient-to-tl from-[#D99B26]/20 to-transparent" />
        <Scale className="pointer-events-none absolute right-5 top-1/2 h-14 w-14 -translate-y-1/2 text-[#D99B26]/25" />

        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-11 w-1 shrink-0 rounded-full bg-gradient-to-b from-[#B47B14] to-[#D99B26]" />
          <div>
            <p className="text-xs font-medium text-slate-500">
              Good Afternoon 👋
            </p>
            <h1 className="text-xl font-bold text-[#14243B]">
              {adminUser?.name || "Adv. Sneha Patil"}
            </h1>
          </div>
        </div>
      </div>

      {/* Main 2-Column Dashboard Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left Column: Deep Navy Live Working Shift Card */}
        <div className="lg:col-span-5 relative overflow-hidden flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#0F213B] via-[#142B4D] to-[#1D3B66] p-6 text-white shadow-xl min-h-[290px]">
          {/* Subtle architectural overlay */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-white/5 blur-xl" />
          <div className="pointer-events-none absolute right-4 bottom-12 h-32 w-40 rounded-2xl border border-white/10 bg-white/[0.03] -skew-y-6" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-slate-200">
              <Calendar className="h-4 w-4 text-slate-300" />
              Today, 30 Dec 2026
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                isLoggedIn
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                  : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLoggedIn ? "bg-emerald-400" : "bg-amber-300"
                }`}
              />
              {isLoggedIn ? "Working" : "Off Duty"}
            </span>
          </div>

          <div className="relative z-10 my-7 flex items-center justify-between gap-3">
            <div>
              <div className="text-4xl font-extrabold tracking-tight">
                10:03 <span className="text-lg font-semibold">AM</span>
              </div>
              <div className="mt-2 flex items-center gap-2 text-xs text-slate-200">
                <span className="h-3.5 w-0.5 rounded-full bg-[#D99B26]" />
                <span>{isLoggedIn ? "Logged In" : "Logged Out"}</span>
              </div>
            </div>

            <div className="h-12 w-px bg-white/15" />

            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-xs">
              <MapPin className="h-3.5 w-3.5 text-[#D99B26]" />
              Office
            </span>
          </div>

          <div className="relative z-10 space-y-2.5">
            <button
              type="button"
              onClick={handleToggleStatus}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-bold text-[#14243B] shadow-sm transition hover:bg-[#FAF7F0] active:scale-[0.99]"
            >
              {isLoggedIn ? (
                <>
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={locationBusy}
              onClick={() => sendLiveLocation("Field Executive live check-in")}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 py-2.5 text-xs font-semibold text-white backdrop-blur-xs transition hover:bg-white/20 active:scale-[0.99] disabled:opacity-60"
            >
              {locationBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D99B26]" />
              ) : (
                <Navigation className="h-3.5 w-3.5 text-[#D99B26]" />
              )}
              <span>
                {isLocating
                  ? "Getting GPS..."
                  : isSending
                  ? "Logging Location..."
                  : "Share Live Field Location"}
              </span>
            </button>

            {locationError && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3 py-2 text-[11px] text-rose-100">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-300" />
                <span>{locationError}</span>
              </div>
            )}

            {locationSaved && lastLocation && (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-[11px] text-emerald-100">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  {locationResponse?.message || "Location logged"}
                </span>
                <span className="font-mono text-[10px] text-emerald-200">
                  {lastLocation.latitude}, {lastLocation.longitude}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Overview + My Summary + Time Summary */}
        <div className="lg:col-span-7 space-y-4">
          {/* Overview */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-[#14243B]">
                <BarChart2 className="h-4 w-4 text-[#B47B14]" />
                Overview
                {summaryLoading && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#B47B14]" />
                )}
              </h2>
              <Link
                href="/employee/attendance"
                className="text-xs font-semibold text-[#B47B14] hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  label: "Present",
                  value: summary.present,
                  icon: Calendar,
                  iconBg: "bg-emerald-50 text-emerald-600",
                  wave: "from-emerald-100/70 to-transparent",
                },
                {
                  label: "Late",
                  value: summary.late,
                  icon: Clock,
                  iconBg: "bg-amber-50 text-[#B47B14]",
                  wave: "from-amber-100/70 to-transparent",
                },
                {
                  label: "On Leave",
                  value: summary.onLeave,
                  icon: CalendarOff,
                  iconBg: "bg-orange-50 text-amber-600",
                  wave: "from-orange-100/60 to-transparent",
                },
                {
                  label: "Absent",
                  value: summary.absent,
                  icon: FileText,
                  iconBg: "bg-sky-50 text-sky-600",
                  wave: "from-sky-100/60 to-transparent",
                },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-3.5 shadow-xs backdrop-blur-xl"
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t ${stat.wave}`}
                    />
                    <div className="relative flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${stat.iconBg}`}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <div className="text-xl font-bold text-[#14243B] leading-tight">
                          {stat.value}
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {stat.label}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* My Summary */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-xs backdrop-blur-xl">
            <h3 className="text-sm font-bold text-[#14243B]">My Summary</h3>

            <div className="mt-4 flex flex-row items-center gap-4 sm:gap-6">
              {/* Circular Ring */}
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 flex-col items-center justify-center rounded-full border-[5px] sm:border-[6px] border-emerald-500 bg-white shadow-2xs">
                <span className="text-base sm:text-lg font-bold text-[#14243B]">
                  {summary.presentPercentage}%
                </span>
                <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-slate-400">
                  Present
                </span>
              </div>

              {/* Breakdown Rows */}
              <div className="min-w-0 flex-1 space-y-2 text-xs">
                {[
                  {
                    label: "Present",
                    value: `${summary.present} Days`,
                    dot: "bg-emerald-500",
                  },
                  {
                    label: "Late",
                    value: `${summary.late} Days`,
                    dot: "bg-[#B47B14]",
                  },
                  {
                    label: "On Leave",
                    value: `${summary.onLeave} Days`,
                    dot: "bg-sky-500",
                  },
                  {
                    label: "Absent",
                    value: `${summary.absent} Days`,
                    dot: "bg-rose-500",
                  },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between"
                  >
                    <span className="inline-flex items-center gap-2 text-slate-600">
                      <span className={`h-2 w-2 rounded-full ${row.dot}`} />
                      {row.label}
                    </span>
                    <span className="font-semibold text-[#14243B]">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Time Summary */}
          <div className="rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-xs backdrop-blur-xl">
            <h3 className="text-sm font-bold text-[#14243B]">Time Summary</h3>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3 text-center">
                <div className="text-[10px] font-medium text-slate-500">
                  Expected Days
                </div>
                <div className="mt-1 text-base font-bold text-[#14243B]">
                  {summary.expectedDays}
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3 text-center">
                <div className="text-[10px] font-medium text-slate-500">
                  Actual Days
                </div>
                <div className="mt-1 text-base font-bold text-[#14243B]">
                  {summary.actualDays}
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3 text-center">
                <div className="text-[10px] font-medium text-slate-500">
                  Expected Hrs
                </div>
                <div className="mt-1 text-base font-bold text-[#14243B]">
                  {summary.expectedHrs}
                </div>
              </div>

              <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-3 text-center">
                <div className="text-[10px] font-medium text-slate-500">
                  Completed Hrs
                </div>
                <div className="mt-1 text-base font-bold text-[#14243B]">
                  {summary.completedHrs}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
