"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  FileEdit,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

type RegStatus = "Pending" | "Approved" | "Rejected";

interface RegularizationRequest {
  id: string;
  attendanceDate: string;
  loginDate: string;
  loginTime: string;
  logoutDate: string;
  logoutTime: string;
  reason: string;
  status: RegStatus;
}

const STATUS_BADGE: Record<RegStatus, string> = {
  Pending: "bg-amber-50 text-[#B47B14] border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatTime12(t: string) {
  if (!t) return "—";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${mStr} ${suffix}`;
}

export default function EmployeeRegularizationPage() {
  const [requests, setRequests] = useState<RegularizationRequest[]>([]);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState("2026-12-30");
  const [loginDate, setLoginDate] = useState("2026-12-30");
  const [loginTime, setLoginTime] = useState("");
  const [logoutDate, setLogoutDate] = useState("2026-12-30");
  const [logoutTime, setLogoutTime] = useState("");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendanceDate || !loginDate || !loginTime || !logoutDate || !logoutTime || !reason.trim()) {
      return;
    }

    const newReq: RegularizationRequest = {
      id: `reg-${Date.now()}`,
      attendanceDate,
      loginDate,
      loginTime: formatTime12(loginTime),
      logoutDate,
      logoutTime: formatTime12(logoutTime),
      reason: reason.trim(),
      status: "Pending",
    };

    setRequests((prev) => [newReq, ...prev]);
    setIsApplyOpen(false);
    setLoginTime("");
    setLogoutTime("");
    setReason("");
    setToast("Regularization request submitted.");
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <div className="space-y-4 animate-reveal">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header Row: My Regularizations + + Apply */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-[#14243B]">
          My Regularizations
        </h1>
        <button
          type="button"
          onClick={() => setIsApplyOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Apply
        </button>
      </div>

      {/* Empty State or Requests List */}
      {requests.length === 0 ? (
        <div className="mx-auto max-w-md rounded-3xl border border-[#E8DFCE] bg-white/90 px-6 py-10 text-center shadow-xs backdrop-blur-xl">
          <p className="text-sm font-medium text-slate-500">
            No regularization requests found.
          </p>
          <button
            type="button"
            onClick={() => setIsApplyOpen(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-6 py-3 text-xs font-semibold text-white shadow-md transition hover:brightness-105 active:scale-95"
          >
            <FileEdit className="h-4 w-4" />
            Apply Regularization
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {requests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E8DFCE] bg-white/90 p-4 shadow-xs backdrop-blur-xl text-xs space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#14243B] text-sm">
                  {req.attendanceDate}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[req.status]}`}
                >
                  {req.status === "Approved" && (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {req.status === "Pending" && <Clock className="h-3 w-3" />}
                  {req.status === "Rejected" && <XCircle className="h-3 w-3" />}
                  {req.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-2.5">
                <div>
                  <span className="block text-[10px] text-slate-400">
                    Login In
                  </span>
                  <span className="font-semibold text-emerald-700">
                    {req.loginDate} • {req.loginTime}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">
                    Logout
                  </span>
                  <span className="font-semibold text-[#B47B14]">
                    {req.logoutDate} • {req.logoutTime}
                  </span>
                </div>
              </div>

              <p className="text-[11px] text-slate-600">{req.reason}</p>
            </div>
          ))}
        </div>
      )}

      {/* Apply Regularization Modal Popup */}
      {isApplyOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
            onClick={() => setIsApplyOpen(false)}
          >
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E8DFCE] bg-[#FAF7F0]/95 backdrop-blur-2xl p-6 shadow-2xl space-y-4 animate-reveal"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#14243B]">
                  Apply Regularization
                </h2>
                <button
                  type="button"
                  onClick={() => setIsApplyOpen(false)}
                  aria-label="Close regularization modal"
                  className="rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 hover:bg-white hover:text-[#14243B]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Attendance Date */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Attendance Date
                </label>
                <input
                  type="date"
                  required
                  value={attendanceDate}
                  onChange={(e) => setAttendanceDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              {/* Login In (Date + Time) */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Login In
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    required
                    value={loginDate}
                    onChange={(e) => setLoginDate(e.target.value)}
                    aria-label="Login Date"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                  />
                  <input
                    type="time"
                    required
                    value={loginTime}
                    onChange={(e) => setLoginTime(e.target.value)}
                    aria-label="Login Time"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                  />
                </div>
              </div>

              {/* Logout (Date + Time) */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Logout
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="date"
                    required
                    value={logoutDate}
                    onChange={(e) => setLogoutDate(e.target.value)}
                    aria-label="Logout Date"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                  />
                  <input
                    type="time"
                    required
                    value={logoutTime}
                    onChange={(e) => setLogoutTime(e.target.value)}
                    aria-label="Logout Time"
                    className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs sm:text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Reason
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why regularization is needed..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]"
              >
                Submit Request
              </button>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
