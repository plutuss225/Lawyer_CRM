"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  User,
  X,
} from "lucide-react";
import {
  AdminLeaveApiRecord,
  approveAdminLeave,
  fetchAdminLeaves,
  getStoredAuth,
  rejectAdminLeave,
} from "../lib/api";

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
  rejectionReason?: string;
}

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
  if (!iso) return "—";
  const datePart = iso.includes("T") ? iso.split("T")[0] : iso;
  const [y, m, d] = datePart.split("-");
  if (!y || !m || !d) return iso;
  return `${d}/${m}/${y}`;
}

function calcDays(start: string, end: string) {
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

function normalizeStatus(raw?: string): LeaveStatus {
  const s = (raw || "").trim().toLowerCase();
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Rejected";
  return "Pending";
}

export default function LeaveManagementPage() {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("All Statuses");
  const [dateFilter, setDateFilter] = useState<DateFilterOption>("All Time");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [statusOverrides, setStatusOverrides] = useState<
    Record<
      string,
      { status: LeaveStatus; adminNote?: string; rejectionReason?: string }
    >
  >({});
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(
    null
  );
  const [approveTarget, setApproveTarget] = useState<LeaveRequest | null>(null);
  const [rejectTarget, setRejectTarget] = useState<LeaveRequest | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState("");
  const [rejectValidationError, setRejectValidationError] = useState<
    string | null
  >(null);
  const [adminNoteInput, setAdminNoteInput] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data, isLoading, isFetching, isError, error } = useQuery({
    queryKey: [
      "leaves",
      "admin",
      statusFilter,
      debouncedSearch,
      page,
      limit,
    ],
    queryFn: () =>
      fetchAdminLeaves({
        status: statusFilter,
        search: debouncedSearch,
        page,
        limit,
      }),
    enabled: hasToken,
    retry: false,
  });

  const requests = useMemo<LeaveRequest[]>(() => {
    if (!data) return [];
    const rows: AdminLeaveApiRecord[] = Array.isArray(data)
      ? data
      : data.leaves ?? data.records ?? data.data ?? [];

    return rows.map((row, idx) => {
      const id = String(row.id ?? `lv-${idx}`);
      const startRaw = row.start_date || row.startDate || "";
      const endRaw = row.end_date || row.endDate || startRaw;
      const startIso = startRaw.includes("T") ? startRaw.split("T")[0] : startRaw;
      const endIso = endRaw.includes("T") ? endRaw.split("T")[0] : endRaw;
      const override = statusOverrides[id];

      return {
        id,
        employeeName:
          row.employee_name ||
          row.full_name ||
          row.name ||
          row.user?.full_name ||
          row.user?.name ||
          `Employee #${row.user_id ?? idx + 1}`,
        role: row.role || row.user?.role || "Employee",
        department: row.department || row.user?.department || "Legal Practice",
        email: row.email || row.user?.email || "",
        leaveType: row.leave_type || row.leaveType || "Leave",
        startDate: startIso,
        endDate: endIso,
        days: Number(row.total_days ?? row.days ?? calcDays(startIso, endIso)),
        reason: row.reason || "—",
        appliedOn: formatDMY(row.applied_on || row.created_at || startIso),
        status: override?.status ?? normalizeStatus(row.status),
        adminNote: override?.adminNote ?? row.admin_note,
        rejectionReason:
          override?.rejectionReason ?? row.rejection_reason ?? row.admin_note,
      };
    });
  }, [data, statusOverrides]);

  const filteredRequests = useMemo(() => {
    if (dateFilter === "All Time") return requests;
    const now = new Date();
    const todayIso = now.toISOString().split("T")[0];
    const monthPrefix = todayIso.slice(0, 7);

    return requests.filter((req) => {
      if (dateFilter === "Today") {
        return todayIso >= req.startDate && todayIso <= req.endDate;
      }
      if (dateFilter === "This Month") {
        return (
          req.startDate.startsWith(monthPrefix) ||
          req.endDate.startsWith(monthPrefix)
        );
      }
      if (dateFilter === "Custom Date Range") {
        if (customFrom && req.endDate < customFrom) return false;
        if (customTo && req.startDate > customTo) return false;
      }
      return true;
    });
  }, [requests, dateFilter, customFrom, customTo]);

  const paginationMeta = useMemo(() => {
    const p = data?.pagination;
    const total = p?.total ?? p?.total_records ?? requests.length;
    const totalPages =
      p?.total_pages ?? p?.totalPages ?? Math.max(1, Math.ceil(total / limit));
    return { total, totalPages };
  }, [data, requests.length, limit]);

  const approveMutation = useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) =>
      approveAdminLeave(id, note),
    onSuccess: async (res, variables) => {
      const finalNote = variables.note?.trim() || "Approved by Admin.";
      setStatusOverrides((prev) => ({
        ...prev,
        [variables.id]: { status: "Approved", adminNote: finalNote },
      }));
      if (selectedRequest?.id === variables.id) {
        setSelectedRequest((prev) =>
          prev ? { ...prev, status: "Approved", adminNote: finalNote } : null
        );
      }
      setApproveTarget(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["leaves", "admin"] }),
        queryClient.invalidateQueries({ queryKey: ["leaves", "employee"] }),
        queryClient.invalidateQueries({ queryKey: ["attendance", "calendar"] }),
      ]);
      setToastMessage(res?.message || "Leave request approved.");
      setTimeout(() => setToastMessage(null), 3000);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({
      id,
      rejection_reason,
    }: {
      id: string;
      rejection_reason: string;
    }) => rejectAdminLeave(id, rejection_reason),
    onSuccess: async (res, variables) => {
      setStatusOverrides((prev) => ({
        ...prev,
        [variables.id]: {
          status: "Rejected",
          rejectionReason: variables.rejection_reason,
          adminNote: variables.rejection_reason,
        },
      }));
      if (selectedRequest?.id === variables.id) {
        setSelectedRequest((prev) =>
          prev
            ? {
                ...prev,
                status: "Rejected",
                rejectionReason: variables.rejection_reason,
                adminNote: variables.rejection_reason,
              }
            : null
        );
      }
      setRejectTarget(null);
      setRejectionReasonInput("");
      setRejectValidationError(null);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["leaves", "admin"] }),
        queryClient.invalidateQueries({ queryKey: ["leaves", "employee"] }),
      ]);
      setToastMessage(res?.message || "Leave request rejected.");
      setTimeout(() => setToastMessage(null), 3000);
    },
  });

  const openApproveModal = (req: LeaveRequest) => {
    if (req.status !== "Pending") return;
    approveMutation.reset();
    setApproveTarget(req);
  };

  const handleConfirmApprove = () => {
    if (!approveTarget || approveTarget.status !== "Pending") return;
    approveMutation.mutate({
      id: approveTarget.id,
      note: adminNoteInput.trim() || undefined,
    });
  };

  const openRejectModal = (req: LeaveRequest) => {
    if (req.status !== "Pending") return;
    rejectMutation.reset();
    setRejectionReasonInput("");
    setRejectValidationError(null);
    setRejectTarget(req);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget || rejectTarget.status !== "Pending") return;
    setRejectValidationError(null);
    if (!rejectionReasonInput.trim()) {
      setRejectValidationError("Please enter a rejection reason.");
      return;
    }
    rejectMutation.mutate({
      id: rejectTarget.id,
      rejection_reason: rejectionReasonInput.trim(),
    });
  };

  const openDetails = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setAdminNoteInput(req.adminNote || "");
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#14243B]">
            <span>Leave Requests</span>
            {isFetching && !isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            )}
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
              onChange={(e) => {
                setStatusFilter(e.target.value as StatusFilter);
                setPage(1);
              }}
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

      {/* Loading & Error States */}
      {hasToken && isLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#E6DFCE] bg-white py-12 text-sm font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
          <span>Loading leave requests...</span>
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            {error instanceof Error
              ? error.message
              : "Failed to load leave requests."}
          </span>
        </div>
      )}

      {/* Leave Requests Table (Desktop) */}
      {!isLoading && !isError && (
        <div className="hidden overflow-hidden rounded-2xl border border-[#E6DFCE] bg-white shadow-xs md:block">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#EFE9DA] bg-[#FAF7F0]/70 text-[11px] font-bold uppercase tracking-wider text-[#14243B]">
                  <th className="px-5 py-4">Employee Name</th>
                  <th className="px-4 py-4">Leave Type</th>
                  <th className="px-4 py-4">Start Date</th>
                  <th className="px-4 py-4">End Date</th>
                  <th className="px-4 py-4">Total Days</th>
                  <th className="px-4 py-4">Reason</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE9DA] text-sm">
                {filteredRequests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-5 py-10 text-center text-sm text-[#6B7280]"
                    >
                      No leave requests found.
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
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14243B] text-xs font-bold text-white">
                            {getInitial(req.employeeName)}
                          </div>
                          <span className="font-semibold text-[#14243B]">
                            {req.employeeName}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-xs font-medium text-[#14243B]">
                        {req.leaveType}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#4B5563]">
                        {formatDMY(req.startDate)}
                      </td>
                      <td className="px-4 py-4 text-xs text-[#4B5563]">
                        {formatDMY(req.endDate)}
                      </td>
                      <td className="px-4 py-4 text-xs font-semibold text-[#14243B]">
                        {req.days} {req.days === 1 ? "day" : "days"}
                      </td>
                      <td className="max-w-[200px] px-4 py-4 text-xs text-[#4B5563]">
                        <p className="truncate" title={req.reason}>
                          {req.reason}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                            STATUS_BADGE[req.status]
                          }`}
                        >
                          {req.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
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
                                onClick={() => openApproveModal(req)}
                                title="Approve"
                                className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openRejectModal(req)}
                                title="Reject"
                                className="rounded-lg bg-rose-600 p-1.5 text-white hover:bg-rose-700"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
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
      )}

      {/* Mobile Cards */}
      {!isLoading && !isError && (
        <div className="space-y-4 md:hidden">
          {filteredRequests.length === 0 ? (
            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-10 text-center text-sm text-[#6B7280] shadow-xs">
              No leave requests found.
            </div>
          ) : (
            filteredRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-2xl border border-[#E6DFCE] bg-[#FAF7F0]/90 p-5 shadow-xs"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-3.5">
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
                          {formatDMY(req.startDate)} to {formatDMY(req.endDate)}{" "}
                          ({req.days} days)
                        </span>
                      </div>
                    </div>
                  </div>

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
                      className="inline-flex items-center gap-1 rounded-lg border border-[#D8CEB8] bg-white px-2.5 py-1 text-xs font-semibold text-[#14243B]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#B47B14]" />
                      <span>Details</span>
                    </button>
                    {req.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => openApproveModal(req)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openRejectModal(req)}
                          className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          <X className="h-3.5 w-3.5" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-[#E6DFCE] bg-white px-4 py-3">
                  <p className="text-xs font-semibold text-[#14243B]">Reason:</p>
                  <p className="mt-0.5 text-sm text-[#4B5563]">{req.reason}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Pagination Controls */}
      {!isLoading && !isError && (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#E6DFCE] bg-white px-5 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-[#5C667A]">
            Total Records:{" "}
            <strong className="text-[#14243B]">{paginationMeta.total}</strong>{" "}
            • Page <strong className="text-[#14243B]">{page}</strong> of{" "}
            <strong className="text-[#14243B]">
              {paginationMeta.totalPages}
            </strong>
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8CEB8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14243B] transition hover:bg-[#FAF7F0] disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={page >= paginationMeta.totalPages || isFetching}
              onClick={() =>
                setPage((p) => Math.min(paginationMeta.totalPages, p + 1))
              }
              className="inline-flex items-center gap-1 rounded-xl border border-[#D8CEB8] bg-white px-3 py-1.5 text-xs font-semibold text-[#14243B] transition hover:bg-[#FAF7F0] disabled:opacity-50"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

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
                  <span className="text-[#6B7280]">Total Days</span>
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
                {selectedRequest.email && (
                  <div>
                    <span className="text-[#6B7280]">Email</span>
                    <p className="mt-0.5 flex items-center gap-1 font-medium text-[#14243B]">
                      <User className="h-3.5 w-3.5 text-[#B47B14]" />
                      <span className="truncate">{selectedRequest.email}</span>
                    </p>
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
                  Reason
                </p>
                <p className="mt-1.5 rounded-2xl border border-[#EFE9DA] bg-white p-3.5 text-sm leading-relaxed text-[#14243B]">
                  {selectedRequest.reason}
                </p>
              </div>

              {selectedRequest.status === "Rejected" &&
                selectedRequest.rejectionReason && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                      Rejection Reason
                    </p>
                    <p className="mt-1.5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-sm leading-relaxed text-rose-800">
                      {selectedRequest.rejectionReason}
                    </p>
                  </div>
                )}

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
              {selectedRequest.status === "Pending" && (
                <>
                  <button
                    type="button"
                    onClick={() => openRejectModal(selectedRequest)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-rose-700"
                  >
                    <X className="h-4 w-4" />
                    <span>Reject</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openApproveModal(selectedRequest)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                  >
                    <Check className="h-4 w-4" />
                    <span>Approve</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Approve Leave Confirmation Modal */}
      {approveTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setApproveTarget(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DA] pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Approve Leave Request
                </h2>
                <p className="mt-0.5 text-xs text-[#5C667A]">
                  Confirm approval for this pending leave request?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                aria-label="Close approve modal"
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#EFE9DA] bg-[#FAF7F0] p-4 text-xs space-y-1.5">
              <p className="text-sm font-bold text-[#14243B]">
                {approveTarget.employeeName}
              </p>
              <p className="text-[#5C667A]">
                {approveTarget.leaveType} • {formatDMY(approveTarget.startDate)}{" "}
                to {formatDMY(approveTarget.endDate)} ({approveTarget.days}{" "}
                {approveTarget.days === 1 ? "day" : "days"})
              </p>
              <p className="text-[#14243B]">
                <strong>Reason:</strong> {approveTarget.reason}
              </p>
            </div>

            {approveMutation.isError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  {approveMutation.error instanceof Error
                    ? approveMutation.error.message
                    : "Failed to approve leave request."}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
              <button
                type="button"
                onClick={() => setApproveTarget(null)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={approveMutation.isPending}
                onClick={handleConfirmApprove}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                {approveMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {approveMutation.isPending
                    ? "Approving..."
                    : "Confirm Approve"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Leave Confirmation Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setRejectTarget(null)}
        >
          <form
            onSubmit={handleConfirmReject}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DA] pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Reject Leave Request
                </h2>
                <p className="mt-0.5 text-xs text-[#5C667A]">
                  {rejectTarget.employeeName} • {rejectTarget.leaveType}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                aria-label="Close reject modal"
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div>
              <label
                htmlFor="rejection-reason"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]"
              >
                Rejection Reason <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="rejection-reason"
                rows={3}
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
                placeholder="Enter reason for rejecting this leave request..."
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>

            {(rejectValidationError || rejectMutation.isError) && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  {rejectValidationError ||
                    (rejectMutation.error instanceof Error
                      ? rejectMutation.error.message
                      : "Failed to reject leave request.")}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rejectMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
              >
                {rejectMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {rejectMutation.isPending
                    ? "Rejecting..."
                    : "Confirm Reject"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
