"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Send,
  X,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useAuthMe } from "@/app/hooks/useAuthMe";
import {
  applyEmployeeLeave,
  EmployeeLeaveApiRecord,
  fetchEmployeeLeaves,
  getStoredAuth,
} from "@/app/lib/api";

type LeaveStatus = "Approved" | "Pending" | "Rejected";

interface LeaveRequest {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
}

const LEAVE_BADGE: Record<LeaveStatus, string> = {
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Pending: "bg-amber-50 text-[#B47B14] border-amber-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

function calcDays(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

function formatDMY(val: string) {
  if (!val) return "—";
  const datePart = val.includes("T") ? val.split("T")[0] : val;
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return val;
  return `${Number(d)}/${Number(m)}/${y}`;
}

function normalizeStatus(raw?: string): LeaveStatus {
  const s = (raw || "").trim().toLowerCase();
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Rejected";
  return "Pending";
}

export default function EmployeeLeavesPage() {
  const queryClient = useQueryClient();
  const { adminUser } = useAuthMe();
  const [hasToken, setHasToken] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [leaveCategory, setLeaveCategory] = useState("Sick Leave");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [submittedLeaves, setSubmittedLeaves] = useState<LeaveRequest[]>([]);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  const leavesQuery = useQuery({
    queryKey: ["leaves", "employee"],
    queryFn: fetchEmployeeLeaves,
    enabled: hasToken,
    retry: false,
  });

  const leaves = useMemo<LeaveRequest[]>(() => {
    const res = leavesQuery.data;
    const rows: EmployeeLeaveApiRecord[] = !res
      ? []
      : Array.isArray(res)
      ? res
      : res.leaves ?? res.records ?? res.data ?? [];

    const apiLeaves = rows.map((row, idx) => {
      const startRaw = row.start_date || row.startDate || "";
      const endRaw = row.end_date || row.endDate || startRaw;
      return {
        id: String(row.id ?? `lv-${idx}`),
        leaveType: row.leave_type || row.leaveType || "Leave",
        startDate: formatDMY(startRaw),
        endDate: formatDMY(endRaw),
        days: Number(row.total_days ?? row.days ?? calcDays(startRaw, endRaw)),
        reason: row.reason || "—",
        status: normalizeStatus(row.status),
      };
    });

    const existingIds = new Set(apiLeaves.map((l) => l.id));
    const merged = [
      ...submittedLeaves.filter((l) => !existingIds.has(l.id)),
      ...apiLeaves,
    ];
    return merged;
  }, [leavesQuery.data, submittedLeaves]);

  const applyMutation = useMutation({
    mutationFn: applyEmployeeLeave,
    onSuccess: async (res, variables) => {
      const created = res?.leave || res?.data;
      setSubmittedLeaves((prev) => [
        {
          id: String(created?.id ?? `lv-${Date.now()}`),
          leaveType: variables.leave_type,
          startDate: formatDMY(variables.start_date),
          endDate: formatDMY(variables.end_date),
          days: calcDays(variables.start_date, variables.end_date),
          reason: variables.reason,
          status: normalizeStatus(created?.status || "Pending"),
        },
        ...prev,
      ]);
      await queryClient.invalidateQueries({ queryKey: ["leaves", "employee"] });
      setIsModalOpen(false);
      setStartDate("");
      setEndDate("");
      setReason("");
      setValidationError(null);
      setToast(res?.message || "Leave request submitted for manager approval.");
      setTimeout(() => setToast(null), 3200);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    applyMutation.reset();

    if (!startDate || !endDate) {
      setValidationError("Please select both Start Date and End Date.");
      return;
    }
    if (endDate < startDate) {
      setValidationError("End Date cannot be earlier than Start Date.");
      return;
    }
    if (!reason.trim()) {
      setValidationError("Please provide a reason for your leave application.");
      return;
    }

    const storedUser = getStoredAuth().user;
    const rawUserId = adminUser?.id ?? storedUser?.id;
    if (!rawUserId || String(rawUserId).includes("@")) {
      setValidationError(
        "Unable to determine authenticated user ID. Please sign in again."
      );
      return;
    }

    applyMutation.mutate({
      user_id: rawUserId,
      leave_type: leaveCategory,
      start_date: startDate,
      end_date: endDate,
      reason: reason.trim(),
    });
  };

  return (
    <div className="mx-auto max-w-4xl animate-reveal">
      {toast && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 z-50 -translate-x-1/2 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Leave Management Card */}
      <div className="rounded-3xl border border-[#E8DFCE] bg-white/90 p-5 sm:p-6 shadow-xs backdrop-blur-xl space-y-5">
        <div>
          <h1 className="text-xl font-bold text-[#14243B]">
            Leave Management
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Request new leaves and track the status of your applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setValidationError(null);
            applyMutation.reset();
            setIsModalOpen(true);
          }}
          className="flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]"
        >
          Apply for Leave
        </button>

        {/* Loading & Error States */}
        {hasToken && leavesQuery.isLoading && (
          <div className="flex items-center justify-center gap-2 py-8 text-xs font-medium text-[#14243B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            <span>Loading leave history...</span>
          </div>
        )}

        {leavesQuery.isError && (
          <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>
              {leavesQuery.error instanceof Error
                ? leavesQuery.error.message
                : "Failed to load leave history."}
            </span>
          </div>
        )}

        {/* Leave Applications List */}
        {!leavesQuery.isLoading && leaves.length === 0 ? (
          <div className="rounded-2xl border border-[#E8DFCE] bg-[#FAF7F0]/60 py-10 text-center text-xs font-medium text-slate-500">
            No leave applications found.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {leaves.map((lv) => (
              <div
                key={lv.id}
                className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[#14243B]">
                    {lv.leaveType}
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${LEAVE_BADGE[lv.status]}`}
                  >
                    {lv.status}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>
                      {lv.startDate} to {lv.endDate}
                    </span>
                  </span>
                  <span className="shrink-0 text-slate-500">
                    ({lv.days} {lv.days === 1 ? "day" : "days"})
                  </span>
                </div>

                <p className="text-xs italic text-slate-500">
                  Reason: &ldquo;{lv.reason}&rdquo;
                </p>

                <div>
                  {lv.status === "Approved" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600">
                      <Check className="h-4 w-4" />
                    </span>
                  )}
                  {lv.status === "Pending" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-amber-50 border border-amber-200 text-[#B47B14]">
                      <Clock className="h-4 w-4" />
                    </span>
                  )}
                  {lv.status === "Rejected" && (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 border border-rose-200 text-rose-600">
                      <XCircle className="h-4 w-4" />
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Apply for Leave Modal Popup */}
      {isModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E8DFCE] bg-[#FAF7F0]/95 backdrop-blur-2xl p-6 shadow-2xl space-y-4 animate-reveal"
            >
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close leave modal"
                className="absolute right-4 top-4 rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 hover:bg-white hover:text-[#14243B]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center pr-4">
                <h2 className="text-lg font-bold text-[#14243B]">
                  Apply for Leave
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submit a new leave request for manager approval.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14243B]">
                  Leave Type
                </label>
                <select
                  value={leaveCategory}
                  onChange={(e) => setLeaveCategory(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                >
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Earned Leave">Earned Leave</option>
                  <option value="Half Day Leave">Half Day Leave</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14243B]">
                  Start Date
                </label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    if (!endDate) setEndDate(e.target.value);
                  }}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14243B]">
                  End Date
                </label>
                <input
                  type="date"
                  required
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#14243B]">
                  Reason / Justification
                </label>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide context or details about your leave application..."
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              {(validationError || applyMutation.isError) && (
                <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    {validationError ||
                      (applyMutation.error instanceof Error
                        ? applyMutation.error.message
                        : "Failed to submit leave application.")}
                  </span>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  disabled={applyMutation.isPending}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
                >
                  {applyMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  <span>
                    {applyMutation.isPending
                      ? "Submitting..."
                      : "Submit Request"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="w-full py-2 text-center text-xs font-semibold text-slate-600 hover:text-[#14243B]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
}
