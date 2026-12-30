"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Clock,
  Wifi,
  MapPin,
  RefreshCw,
  CheckCircle2,
  LogIn,
  LogOut,
  History,
} from "lucide-react";

interface PunchLog {
  id: string;
  action: "Login" | "Logout";
  time: string;
  wifi: string;
  coords: string;
}

export default function EmployeeCheckInPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [wifiName, setWifiName] = useState("LegalDesk-Office");
  const [toast, setToast] = useState<string | null>(null);
  const [logs, setLogs] = useState<PunchLog[]>([
    {
      id: "p-1",
      action: "Login",
      time: "10:02 AM",
      wifi: "LegalDesk-Office",
      coords: "18.602403, 73.754133",
    },
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 3000);
  };

  const handleAction = (action: "Login" | "Logout") => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setIsLoggedIn(action === "Login");
    setLogs((prev) => [
      {
        id: `p-${Date.now()}`,
        action,
        time: timeStr,
        wifi: wifiName,
        coords: "18.602403, 73.754133",
      },
      ...prev,
    ]);
    showToast(
      action === "Login"
        ? `Attendance Login recorded at ${timeStr}`
        : `Attendance Logout recorded at ${timeStr}`
    );
  };

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 animate-reveal">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Left / Main Column: Wi-Fi Attendance Hero + Unified Info Card + Logout/Login */}
      <div className="lg:col-span-7 space-y-3.5">
        <div className="relative overflow-hidden rounded-3xl border border-[#E8DFCE] bg-white/90 p-5 sm:p-6 shadow-xs backdrop-blur-xl">
          <div className="flex items-center justify-between gap-4">
            <div className="max-w-[58%] space-y-2.5">
              <h1 className="text-2xl font-bold leading-tight text-[#14243B]">
                Wi-Fi
                <br />
                Attendance
              </h1>
              <div className="h-1 w-10 rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26]" />
              <p className="text-xs leading-relaxed text-slate-500">
                Connect to your office Wi-Fi network and submit your location to
                login or logout.
              </p>
            </div>

            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-40">
              <svg
                viewBox="0 0 180 180"
                className="h-full w-full"
                aria-hidden="true"
              >
                <rect x="20" y="65" width="24" height="80" rx="4" fill="#F1ECE1" />
                <rect x="48" y="45" width="30" height="100" rx="4" fill="#E8DFCE" />
                <rect x="82" y="55" width="28" height="90" rx="4" fill="#F1ECE1" />
                <rect x="114" y="38" width="26" height="107" rx="4" fill="#E8DFCE" />
                <rect x="144" y="72" width="20" height="73" rx="4" fill="#F1ECE1" />

                <path
                  d="M64 38 C82 22, 118 22, 136 38"
                  fill="none"
                  stroke="#D99B26"
                  strokeOpacity="0.35"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M74 50 C88 38, 112 38, 126 50"
                  fill="none"
                  stroke="#D99B26"
                  strokeOpacity="0.55"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <path
                  d="M84 62 C93 54, 107 54, 116 62"
                  fill="none"
                  stroke="#B47B14"
                  strokeOpacity="0.75"
                  strokeWidth="5"
                  strokeLinecap="round"
                />

                <ellipse cx="100" cy="148" rx="36" ry="6" fill="#E8DFCE" />

                <path
                  d="M100 66 C80 66, 66 81, 66 100 C66 122, 100 146, 100 146 C100 146, 134 122, 134 100 C134 81, 120 66, 100 66 Z"
                  fill="url(#empWifiPinGrad)"
                />
                <circle cx="100" cy="99" r="13" fill="#FFFFFF" />

                <ellipse cx="46" cy="142" rx="10" ry="7" fill="#4ADE80" fillOpacity="0.85" />
                <ellipse cx="56" cy="145" rx="7" ry="5" fill="#22C55E" fillOpacity="0.9" />
                <ellipse cx="144" cy="140" rx="8" ry="11" fill="#22C55E" fillOpacity="0.85" />
                <ellipse cx="133" cy="145" rx="6" ry="7" fill="#4ADE80" fillOpacity="0.9" />

                <defs>
                  <linearGradient id="empWifiPinGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#B47B14" />
                    <stop offset="100%" stopColor="#D99B26" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        {/* Unified Info Card */}
        <div className="rounded-3xl border border-slate-200/90 bg-white/90 p-5 shadow-xs backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100/80 text-[#B47B14]">
                <Clock className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Assigned Shift
                </p>
                <p className="text-sm font-bold text-[#14243B]">
                  10:00 AM – 07:00 PM
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200/70 px-3 py-1.5 text-xs font-semibold text-[#B47B14]">
              <Clock className="h-3.5 w-3.5" />
              Today
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
                <Wifi className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Current Wi-Fi
                </p>
                <p className="truncate text-sm font-bold text-[#14243B]">
                  {wifiName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setWifiName("LegalDesk-Office");
                showToast("Wi-Fi & GPS location refreshed.");
              }}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Refresh
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-100/80 text-[#B47B14]">
                <MapPin className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Location
                </p>
                <p className="truncate text-sm font-bold text-[#14243B]">
                  18.602403, 73.754133
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Single Login / Logout Toggle Button */}
        <button
          type="button"
          onClick={() => handleAction(isLoggedIn ? "Logout" : "Login")}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] ${
            isLoggedIn
              ? "bg-gradient-to-r from-[#14243B] to-[#1E3352]"
              : "bg-gradient-to-r from-[#B47B14] to-[#D99B26]"
          }`}
        >
          {isLoggedIn ? (
            <>
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </>
          ) : (
            <>
              <LogIn className="h-5 w-5" />
              <span>Login</span>
            </>
          )}
        </button>
      </div>

      {/* Right Column: Today's Attendance Log */}
      <div className="lg:col-span-5 h-fit rounded-3xl border border-slate-200 bg-white/85 p-5 shadow-xs backdrop-blur-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#14243B]">
            <Clock className="h-4 w-4 text-[#B47B14]" />
            Today&apos;s Attendance Log
          </h2>
          <Link
            href="/employee/attendance"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#B47B14] hover:underline"
          >
            <History className="h-3.5 w-3.5" />
            History
          </Link>
        </div>

        <div className="mb-3 rounded-2xl border border-[#E8DFCE] bg-[#FAF7F0] px-3.5 py-2.5 text-xs">
          <span className="text-slate-500">Current Status: </span>
          <span
            className={`font-bold ${
              isLoggedIn ? "text-emerald-700" : "text-[#14243B]"
            }`}
          >
            {isLoggedIn ? "Logged In (Active Shift)" : "Ready / Logged Out"}
          </span>
        </div>

        <div className="space-y-2.5">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/90 px-4 py-3 text-xs"
            >
              <div>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    log.action === "Login"
                      ? "text-emerald-700"
                      : "text-[#B47B14]"
                  }`}
                >
                  {log.action === "Login" ? (
                    <LogIn className="h-3.5 w-3.5" />
                  ) : (
                    <LogOut className="h-3.5 w-3.5" />
                  )}
                  {log.action}
                </span>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {log.wifi} • {log.coords}
                </p>
              </div>
              <span className="font-bold text-[#14243B]">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
