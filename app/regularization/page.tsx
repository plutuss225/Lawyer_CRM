"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  Filter,
  Search,
  XCircle,
} from "lucide-react";

type RegStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "All Statuses" | RegStatus;

interface RegularizationRequest {
  id: string;
  employeeName: string;
  date: string;
  requestType: string;
  inTime: string;
  outTime: string;
  reason: string;
  status: RegStatus;
}

const INITIAL_REQUESTS: RegularizationRequest[] = [
  {
    id: "REG-101",
    employeeName: "Adv. Sneha Patil",
    date: "28 Dec 2026",
    requestType: "Missing Check-In",
    inTime: "28 Dec 10:01",
    outTime: "28 Dec 21:15",
    reason: "forgot logout",
    status: "Pending",
  },
  {
    id: "REG-102",
    employeeName: "Pratik More",
    date: "27 Dec 2026",
    requestType: "Missing Check-In",
    inTime: "27 Dec 09:52",
    outTime: "27 Dec 19:10",
    reason: "Court appearance at City Civil Court",
    status: "Pending",
  },
  {
    id: "REG-103",
    employeeName: "Adv. Rohan Deshmukh",
    date: "26 Dec 2026",
    requestType: "Missing Check-Out",
    inTime: "26 Dec 09:45",
    outTime: "26 Dec 20:30",
    reason: "Biometric terminal offline during evening exit",
    status: "Pending",
  },
  {
    id: "REG-104",
    employeeName: "Priya Kulkarni",
    date: "24 Dec 2026",
    requestType: "Late Login",
    inTime: "24 Dec 10:18",
    outTime: "24 Dec 19:05",
    reason: "Client document verification at Sub-Registrar office",
    status: "Approved",
  },
  {
    id: "REG-105",
    employeeName: "Neha Sharma",
    date: "22 Dec 2026",
    requestType: "Missing Check-In",
    inTime: "22 Dec 10:05",
    outTime: "22 Dec 18:45",
    reason: "Network issue on office Wi-Fi",
    status: "Rejected",
  },
];

const STATUS_BADGE: Record<RegStatus, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-600 border-rose-200",
};

function getInitial(name: string) {
  const cleaned = name.replace(/^Adv\.\s+/i, "").trim();
  return cleaned ? cleaned[0].toUpperCase() : "E";
}

export default function RegularizationPage() {
  const [requests, setRequests] =
    useState<RegularizationRequest[]>(INITIAL_REQUESTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All Statuses");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        req.employeeName.toLowerCase().includes(q) ||
        req.requestType.toLowerCase().includes(q) ||
        req.reason.toLowerCase().includes(q);

      const matchesStatus =
        statusFilter === "All Statuses" || req.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [requests, searchQuery, statusFilter]);

  const handleUpdateStatus = (
    id: string,
    newStatus: "Approved" | "Rejected"
  ) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: newStatus } : item
      )
    );
    const target = requests.find((r) => r.id === id);
    setToastMessage(
      `${target?.employeeName ?? "Request"} marked as ${newStatus}.`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
            Attendance Regularization
          </h1>
          <p className="mt-1 text-sm text-[#5C667A]">
            Review and approve employee check-in, check-out, and shift regularization requests.
          </p>
        </div>

        {toastMessage && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 shadow-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Top Search & Status Filter Card */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DFCE] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A94A6]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search employee or type..."
            className="w-full rounded-xl border border-[#E2D9C5] bg-white py-2.5 pl-10 pr-4 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
          />
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Filter className="h-4 w-4 text-[#5C667A]" />
          <select
            aria-label="Status Filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-sm font-medium text-[#14243B] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
          >
            <option value="All Statuses">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden overflow-hidden rounded-2xl border border-[#E6DFCE] bg-white shadow-xs md:block">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[#EFE9DA] bg-[#FAF7F0]/70 text-[11px] font-bold uppercase tracking-wider text-[#14243B]">
                <th className="px-5 py-4">Employee</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Request Type</th>
                <th className="px-4 py-4">Times (In/Out)</th>
                <th className="px-4 py-4">Reason</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFE9DA] text-sm">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-sm text-[#6B7280]"
                  >
                    No regularization requests match your search or filter.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => (
                  <tr
                    key={req.id}
                    className="transition hover:bg-[#FAF7F0]/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14243B]/10 text-xs font-bold text-[#14243B]">
                          {getInitial(req.employeeName)}
                        </div>
                        <span className="font-semibold text-[#14243B]">
                          {req.employeeName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-[#4B5563]">
                      {req.date}
                    </td>
                    <td className="px-4 py-4 text-xs font-medium text-[#14243B]">
                      {req.requestType}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#4B5563]">
                      <div>
                        <span className="font-medium text-[#14243B]">In:</span>{" "}
                        {req.inTime}
                      </div>
                      <div className="mt-0.5">
                        <span className="font-medium text-[#14243B]">Out:</span>{" "}
                        {req.outTime}
                      </div>
                    </td>
                    <td className="max-w-[200px] px-4 py-4 text-xs text-[#4B5563]">
                      <p className="truncate" title={req.reason}>
                        {req.reason}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${
                          STATUS_BADGE[req.status]
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        {req.status === "Pending" ? (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(req.id, "Approved")
                              }
                              title="Approve request"
                              aria-label={`Approve ${req.employeeName}`}
                              className="rounded-full p-1 text-emerald-600 transition hover:bg-emerald-50 active:scale-95"
                            >
                              <CheckCircle2 className="h-5 w-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateStatus(req.id, "Rejected")
                              }
                              title="Reject request"
                              aria-label={`Reject ${req.employeeName}`}
                              className="rounded-full p-1 text-rose-500 transition hover:bg-rose-50 active:scale-95"
                            >
                              <XCircle className="h-5 w-5" />
                            </button>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-[#9AA3B2]">
                            <Clock className="h-3.5 w-3.5" />
                            <span>Reviewed</span>
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="space-y-3 md:hidden">
        {filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-[#E6DFCE] bg-white p-8 text-center text-sm text-[#6B7280]">
            No regularization requests match your search or filter.
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E6DFCE] bg-white p-4 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14243B]/10 text-xs font-bold text-[#14243B]">
                    {getInitial(req.employeeName)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#14243B]">
                      {req.employeeName}
                    </p>
                    <p className="text-xs text-[#5C667A]">
                      {req.date} • {req.requestType}
                    </p>
                  </div>
                </div>
                <span
                  className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    STATUS_BADGE[req.status]
                  }`}
                >
                  {req.status}
                </span>
              </div>

              <div className="mt-3 rounded-xl border border-[#EFE9DA] bg-[#FAF7F0]/70 p-3 text-xs text-[#4B5563]">
                <div className="flex justify-between">
                  <span>
                    <strong className="text-[#14243B]">In:</strong> {req.inTime}
                  </span>
                  <span>
                    <strong className="text-[#14243B]">Out:</strong>{" "}
                    {req.outTime}
                  </span>
                </div>
                <p className="mt-1.5">
                  <strong className="text-[#14243B]">Reason:</strong>{" "}
                  {req.reason}
                </p>
              </div>

              {req.status === "Pending" && (
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(req.id, "Approved")}
                    className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(req.id, "Rejected")}
                    className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
