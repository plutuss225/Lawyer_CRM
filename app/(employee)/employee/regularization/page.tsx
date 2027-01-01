"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileEdit,
  Plus,
  Clock,
  CheckCircle2,
  XCircle,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";
import {
  EmployeeRegularizationApiRecord,
  fetchEmployeeRegularizations,
  getStoredAuth,
  submitEmployeeRegularization,
} from "@/app/lib/api";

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
  const timePart = t.includes("T") ? t.split("T")[1].slice(0, 5) : t;
  const [hStr, mStr] = timePart.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return t;
  const suffix = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${mStr} ${suffix}`;
}

function splitDateTime(
  raw: string | undefined,
  fallbackDate: string
): { date: string; time: string } {
  if (!raw) return { date: fallbackDate, time: "—" };
  if (raw.includes("T")) {
    const [d, t] = raw.split("T");
    return { date: d, time: formatTime12(t.slice(0, 5)) };
  }
  return { date: fallbackDate, time: formatTime12(raw) };
}

function normalizeStatus(raw?: string): RegStatus {
  const s = (raw || "").trim().toLowerCase();
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Rejected";
  return "Pending";
}

export default function EmployeeRegularizationPage() {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(false);
  const [isApplyOpen, setIsApplyOpen] = useState(false);

  const [attendanceDate, setAttendanceDate] = useState("2026-12-30");
  const [loginDate, setLoginDate] = useState("2026-12-30");
  const [loginTime, setLoginTime] = useState("");
  const [logoutDate, setLogoutDate] = useState("2026-12-30");
  const [logoutTime, setLogoutTime] = useState("");
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  const historyQuery = useQuery({
    queryKey: ["regularization", "employee"],
    queryFn: fetchEmployeeRegularizations,
    enabled: hasToken,
    retry: false,
  });

  const requests = useMemo<RegularizationRequest[]>(() => {
    const res = historyQuery.data;
    if (!res) return [];
    const rows: EmployeeRegularizationApiRecord[] = Array.isArray(res)
      ? res
      : res.records ?? res.requests ?? res.regularizations ?? res.data ?? [];

    return rows.map((row, idx) => {
      const dateStr = row.date || row.attendance_date || "—";
      const checkIn = splitDateTime(
        row.requested_check_in || row.login_time,
        dateStr
      );
      const checkOut = splitDateTime(
        row.requested_check_out || row.logout_time,
        dateStr
      );

      return {
        id: String(row.id ?? `reg-${idx}`),
        attendanceDate: dateStr,
        loginDate: checkIn.date,
        loginTime: checkIn.time,
        logoutDate: checkOut.date,
        logoutTime: checkOut.time,
        reason: row.reason || "—",
        status: normalizeStatus(row.status),
      };
    });
  }, [historyQuery.data]);

  const submitMutation = useMutation({
    mutationFn: submitEmployeeRegularization,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ["regularization", "employee"],
      });
      setIsApplyOpen(false);
      setLoginTime("");
      setLogoutTime("");
      setReason("");
      setValidationError(null);
      setToast(data?.message || "Regularization request submitted.");
      setTimeout(() => setToast(null), 3500);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    submitMutation.reset();

    if (!attendanceDate) {
      setValidationError("Please select an attendance date.");
      return;
    }
    if (!loginDate || !loginTime) {
      setValidationError("Please provide Requested Check-in date and time.");
      return;
    }
    if (!logoutDate || !logoutTime) {
      setValidationError("Please provide Requested Check-out date and time.");
      return;
    }
    if (!reason.trim()) {
      setValidationError("Please enter a reason for regularization.");
      return;
    }

    submitMutation.mutate({
      date: attendanceDate,
      requested_check_in: `${loginDate}T${loginTime}:00`,
      requested_check_out: `${logoutDate}T${logoutTime}:00`,
      reason: reason.trim(),
    });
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
          onClick={() => {
            setValidationError(null);
            submitMutation.reset();
            setIsApplyOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          Apply
        </button>
      </div>

      {/* Loading & Error States for History */}
      {hasToken && historyQuery.isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-3xl border border-[#E8DFCE] bg-white/90 px-6 py-8 text-xs font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
          <span>Loading regularization history...</span>
        </div>
      )}

      {historyQuery.isError && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>
            {historyQuery.error instanceof Error
              ? historyQuery.error.message
              : "Failed to load regularization history."}
          </span>
        </div>
      )}

      {/* Empty State or Requests List */}
      {!historyQuery.isLoading && requests.length === 0 ? (
        <div className="mx-auto max-w-md rounded-3xl border border-[#E8DFCE] bg-white/90 px-6 py-10 text-center shadow-xs backdrop-blur-xl">
          <p className="text-sm font-medium text-slate-500">
            No regularization requests found.
          </p>
          <button
            type="button"
            onClick={() => {
              setValidationError(null);
              submitMutation.reset();
              setIsApplyOpen(true);
            }}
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
                  Requested Check-in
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
                  Requested Check-out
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

              {/* Validation or API Error */}
              {(validationError || submitMutation.isError) && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    {validationError ||
                      (submitMutation.error instanceof Error
                        ? submitMutation.error.message
                        : "Failed to submit regularization request.")}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
              >
                {submitMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {submitMutation.isPending
                    ? "Submitting..."
                    : "Submit Request"}
                </span>
              </button>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
