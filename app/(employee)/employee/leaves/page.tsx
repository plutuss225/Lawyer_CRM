"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import {
  Calendar,
  CheckCircle2,
  Clock,
  XCircle,
  Send,
  X,
  Check,
} from "lucide-react";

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

const INITIAL_LEAVES: LeaveRequest[] = [
  {
    id: "lv-1",
    leaveType: "Sick Leave",
    startDate: "1/7/2026",
    endDate: "4/7/2026",
    days: 4,
    reason: "Sick leave",
    status: "Approved",
  },
  {
    id: "lv-2",
    leaveType: "Casual Leave",
    startDate: "3/8/2026",
    endDate: "4/8/2026",
    days: 2,
    reason: "Family function in Nashik",
    status: "Approved",
  },
  {
    id: "lv-3",
    leaveType: "Earned Leave",
    startDate: "15/12/2026",
    endDate: "16/12/2026",
    days: 2,
    reason: "Outstation personal work",
    status: "Pending",
  },
];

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
  const [y, m, d] = val.split("-");
  if (!y || !m || !d) return val;
  return `${Number(d)}/${Number(m)}/${y}`;
}

export default function EmployeeLeavesPage() {
  const [leaves, setLeaves] = useState<LeaveRequest[]>(INITIAL_LEAVES);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [leaveCategory, setLeaveCategory] = useState("Sick Leave");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) return;

    const newLeave: LeaveRequest = {
      id: `lv-${Date.now()}`,
      leaveType: leaveCategory,
      startDate: formatDMY(startDate),
      endDate: formatDMY(endDate),
      days: calcDays(startDate, endDate),
      reason: reason.trim(),
      status: "Pending",
    };

    setLeaves((prev) => [newLeave, ...prev]);
    setIsModalOpen(false);
    setStartDate("");
    setEndDate("");
    setReason("");
    setToast("Leave request submitted for manager approval.");
    setTimeout(() => setToast(null), 3200);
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
          onClick={() => setIsModalOpen(true)}
          className="flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]"
        >
          Apply for Leave
        </button>

        {/* Leave Applications List */}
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
                  Leave Category
                </label>
                <select
                  value={leaveCategory}
                  onChange={(e) => setLeaveCategory(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                >
                  <option>Sick Leave</option>
                  <option>Casual Leave</option>
                  <option>Earned Leave</option>
                  <option>Half Day Leave</option>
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
                  onChange={(e) => setStartDate(e.target.value)}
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

              <div className="space-y-2 pt-1">
                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]"
                >
                  <Send className="h-4 w-4" />
                  Submit Request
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
