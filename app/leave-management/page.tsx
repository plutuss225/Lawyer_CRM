"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Eye,
  User,
  X,
} from "lucide-react";

type LeaveStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "All Statuses" | LeaveStatus;
type DateFilterOption =
  | "All Time"
  | "Today"
  | "This Month"
  | "Custom Date Range";

interface LeaveRequest {
  id: string;
  employeeName: string;
  role: string;
  department: string;
  email: string;
  leaveType: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  days: number;
  reason: string;
  appliedOn: string;
  status: LeaveStatus;
  adminNote?: string;
}

const TODAY_ISO = "2026-12-30";

const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: "LV-101",
    employeeName: "Adv. Sneha Patil",
    role: "Senior Associate",
    department: "Corporate & Civil Litigation",
    email: "sneha.patil@legaldesk.in",
    leaveType: "Sick_Leave",
    startDate: "2026-12-30",
    endDate: "2026-12-30",
    days: 1,
    reason: "High fever and viral infection; doctor advised rest for the day.",
    appliedOn: "30/12/2026",
    status: "Pending",
  },
  {
    id: "LV-102",
    employeeName: "Adv. Rohan Deshmukh",
    role: "Litigation Counsel",
    department: "High Court Practice",
    email: "rohan.deshmukh@legaldesk.in",
    leaveType: "Vacation_Leave",
    startDate: "2026-12-30",
    endDate: "2026-12-31",
    days: 2,
    reason: "Attending a family wedding ceremony in Pune.",
    appliedOn: "24/12/2026",
    status: "Pending",
  },
  {
    id: "LV-103",
    employeeName: "Priya Kulkarni",
    role: "Legal Paralegal",
    department: "Real Estate & Documentation",
    email: "priya.kulkarni@legaldesk.in",
    leaveType: "Earned_Leave",
    startDate: "2026-12-18",
    endDate: "2026-12-22",
    days: 5,
    reason: "Planned annual family trip; all pending property deeds handed over.",
    appliedOn: "10/12/2026",
    status: "Approved",
    adminNote: "Approved. Handover verified with Real Estate desk.",
  },
  {
    id: "LV-104",
    employeeName: "Neha Sharma",
    role: "Junior Advocate",
    department: "Family & Matrimonial Law",
    email: "neha.sharma@legaldesk.in",
    leaveType: "Casual_Leave",
    startDate: "2026-12-14",
    endDate: "2026-12-15",
    days: 2,
    reason: "Personal work and passport renewal appointment.",
    appliedOn: "11/12/2026",
    status: "Rejected",
    adminNote: "Court hearing scheduled on 15/12/2026; please reschedule.",
  },
  {
    id: "LV-105",
    employeeName: "Vikramaditya Rao",
    role: "Tax & Compliance Advisor",
    department: "Corporate Advisory",
    email: "vikram.rao@legaldesk.in",
    leaveType: "Sick_Leave",
    startDate: "2026-12-08",
    endDate: "2026-12-09",
    days: 2,
    reason: "Severe migraine and dental procedure recovery.",
    appliedOn: "07/12/2026",
    status: "Approved",
    adminNote: "Approved with medical certificate on file.",
  },
];

const STATUS_BADGE: Record<LeaveStatus, string> = {
  Pending: "border-amber-200 bg-amber-50 text-amber-700",
  Approved: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Rejected: "border-rose-200 bg-rose-50 text-rose-600",
};

function getInitial(name: string) {
  const cleaned = name.replace(/^Adv\.\s+/i, "").trim();
  return cleaned ? cleaned[0].toUpperCase() : "E";
}

function formatDMY(iso: string) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

export default function LeaveManagementPage() {
  const [requests, setRequests] = useState<LeaveRequest[]>(INITIAL_LEAVE_REQUESTS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All Statuses");
  const [dateFilter, setDateFilter] = useState<DateFilterOption>("All Time");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const matchesSearch =
        req.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.leaveType.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All Statuses" || req.status === statusFilter;

      let matchesDate = true;
      if (dateFilter === "Today") {
        matchesDate = TODAY_ISO >= req.startDate && TODAY_ISO <= req.endDate;
      } else if (dateFilter === "This Month") {
        matchesDate =
          req.startDate.startsWith("2026-12") ||
          req.endDate.startsWith("2026-12");
      } else if (dateFilter === "Custom Date Range") {
        if (customFrom && req.endDate < customFrom) matchesDate = false;
        if (customTo && req.startDate > customTo) matchesDate = false;
      }

      return matchesSearch && matchesStatus && matchesDate;
    });
  }, [requests, searchQuery, statusFilter, dateFilter, customFrom, customTo]);

  const openDetails = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setAdminNoteInput(req.adminNote || "");
  };

  const handleAction = (
    id: string,
    newStatus: "Approved" | "Rejected",
    note?: string
  ) => {
    setRequests((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: newStatus,
              adminNote:
                note?.trim() ||
                (newStatus === "Approved"
                  ? "Approved by Admin."
                  : "Rejected by Admin."),
            }
          : item
      )
    );

    if (selectedRequest?.id === id) {
      setSelectedRequest((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              adminNote:
                note?.trim() ||
                (newStatus === "Approved"
                  ? "Approved by Admin."
                  : "Rejected by Admin."),
            }
          : null
      );
    }

    const target = requests.find((r) => r.id === id);
    setToastMessage(
      `${target?.employeeName ?? "Leave request"} marked as ${newStatus}.`
    );
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
            Leave Requests
          </h1>
          <p className="mt-1 text-sm text-[#5C667A]">
            Review and manage employee vacation, sick, or personal leave requests.
          </p>
        </div>

        {toastMessage && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-800 shadow-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>

      {/* Filter Bar Card */}
      <div className="rounded-2xl border border-[#E6DFCE] bg-white p-4 shadow-xs sm:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Search by Name */}
          <div>
            <label
              htmlFor="search-employee"
              className="mb-1.5 block text-xs font-medium text-[#5C667A]"
            >
              Search by Name
            </label>
            <input
              id="search-employee"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search employee..."
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label
              htmlFor="status-filter"
              className="mb-1.5 block text-xs font-medium text-[#5C667A]"
            >
              Status Filter
            </label>
            <select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            >
              <option value="All Statuses">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Approved">Approved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {/* Date Filter */}
          <div>
            <label
              htmlFor="date-filter"
              className="mb-1.5 block text-xs font-medium text-[#5C667A]"
            >
              Date Filter
            </label>
            <select
              id="date-filter"
              value={dateFilter}
              onChange={(e) =>
                setDateFilter(e.target.value as DateFilterOption)
              }
              className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
            >
              <option value="All Time">All Time</option>
              <option value="Today">Today</option>
              <option value="This Month">This Month</option>
              <option value="Custom Date Range">Custom Date Range</option>
            </select>
          </div>
        </div>

        {/* Custom Date Range Inputs */}
        {dateFilter === "Custom Date Range" && (
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#EFE9DA] pt-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="custom-from"
                className="mb-1 block text-xs font-medium text-[#5C667A]"
              >
                From Date
              </label>
              <input
                id="custom-from"
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>
            <div>
              <label
                htmlFor="custom-to"
                className="mb-1 block text-xs font-medium text-[#5C667A]"
              >
                To Date
              </label>
              <input
                id="custom-to"
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>
          </div>
        )}
      </div>

      {/* Leave Request Cards */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <div className="rounded-2xl border border-[#E6DFCE] bg-white p-10 text-center text-sm text-[#6B7280] shadow-xs">
            No leave requests found matching your filters.
          </div>
        ) : (
          filteredRequests.map((req) => (
            <div
              key={req.id}
              className="rounded-2xl border border-[#E6DFCE] bg-[#FAF7F0]/90 p-5 shadow-xs transition hover:border-[#D9C7A3]"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3.5">
                  {/* Avatar Initial */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#14243B] text-sm font-bold text-white shadow-xs">
                    {getInitial(req.employeeName)}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-[#14243B]">
                        {req.employeeName}
                      </h2>
                      <span className="text-xs font-medium text-[#5C667A]">
                        {req.leaveType}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center gap-1.5 text-xs text-[#5C667A]">
                      <Calendar className="h-3.5 w-3.5 text-[#B47B14]" />
                      <span>
                        {formatDMY(req.startDate)} to {formatDMY(req.endDate)} (
                        {req.days} days)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Status Badge & Quick Actions */}
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex rounded-lg border px-3 py-1 text-xs font-semibold ${
                      STATUS_BADGE[req.status]
                    }`}
                  >
                    {req.status}
                  </span>

                  <button
                    type="button"
                    onClick={() => openDetails(req)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#D8CEB8] bg-white px-2.5 py-1 text-xs font-semibold text-[#14243B] transition hover:border-[#B47B14] hover:bg-[#FAF7F0]"
                  >
                    <Eye className="h-3.5 w-3.5 text-[#B47B14]" />
                    <span>Details</span>
                  </button>

                  {req.status === "Pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleAction(req.id, "Approved")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAction(req.id, "Rejected")}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-rose-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Reject</span>
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Inner Reason Box */}
              <div className="mt-4 rounded-xl border border-[#E6DFCE] bg-white px-4 py-3 sm:ml-14">
                <p className="text-xs font-semibold text-[#14243B]">Reason:</p>
                <p className="mt-0.5 text-sm text-[#4B5563]">{req.reason}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Leave Request Details Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#EFE9DA] pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#14243B] text-sm font-bold text-white shadow-xs">
                  {getInitial(selectedRequest.employeeName)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[#14243B]">
                    {selectedRequest.employeeName}
                  </h2>
                  <p className="text-xs text-[#6B7280]">
                    {selectedRequest.role} • {selectedRequest.department}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-[#6B7280] transition hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="rounded-lg border border-[#E6DFCE] bg-[#FAF7F0] px-3 py-1 text-xs font-semibold text-[#14243B]">
                  {selectedRequest.leaveType}
                </span>
                <span
                  className={`inline-flex rounded-lg border px-3 py-1 text-xs font-semibold ${
                    STATUS_BADGE[selectedRequest.status]
                  }`}
                >
                  {selectedRequest.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EFE9DA] bg-[#FAF7F0]/70 p-4 text-xs">
                <div>
                  <span className="text-[#6B7280]">Dates</span>
                  <p className="mt-0.5 font-semibold text-[#14243B]">
                    {formatDMY(selectedRequest.startDate)} to{" "}
                    {formatDMY(selectedRequest.endDate)}
                  </p>
                </div>
                <div>
                  <span className="text-[#6B7280]">Duration</span>
                  <p className="mt-0.5 font-semibold text-[#14243B]">
                    {selectedRequest.days} days
                  </p>
                </div>
                <div>
                  <span className="text-[#6B7280]">Applied On</span>
                  <p className="mt-0.5 font-semibold text-[#14243B]">
                    {selectedRequest.appliedOn}
                  </p>
                </div>
                <div>
                  <span className="text-[#6B7280]">Email</span>
                  <p className="mt-0.5 flex items-center gap-1 font-medium text-[#14243B]">
                    <User className="h-3.5 w-3.5 text-[#B47B14]" />
                    <span className="truncate">{selectedRequest.email}</span>
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Reason
                </p>
                <p className="mt-1.5 rounded-2xl border border-[#EFE9DA] bg-white p-3.5 text-sm leading-relaxed text-[#14243B]">
                  {selectedRequest.reason}
                </p>
              </div>

              <div>
                <label
                  htmlFor="admin-remark"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#6B7280]"
                >
                  Admin Remark (Optional)
                </label>
                <textarea
                  id="admin-remark"
                  rows={2}
                  value={adminNoteInput}
                  onChange={(e) => setAdminNoteInput(e.target.value)}
                  placeholder="Add an approval or rejection note..."
                  className="mt-1.5 w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>
            </div>

            <div className="mt-6 flex flex-col-reverse gap-2.5 border-t border-[#EFE9DA] pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2.5 text-sm font-semibold text-[#14243B] transition hover:bg-[#FAF7F0]"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() =>
                  handleAction(selectedRequest.id, "Rejected", adminNoteInput)
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
              >
                <X className="h-4 w-4" />
                <span>Reject</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  handleAction(selectedRequest.id, "Approved", adminNoteInput)
                }
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <Check className="h-4 w-4" />
                <span>Approve</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
