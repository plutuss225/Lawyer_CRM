"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Loader2,
  Search,
  X,
  XCircle,
} from "lucide-react";
import {
  AdminRegularizationApiRecord,
  approveAdminRegularization,
  fetchAdminRegularizations,
  getStoredAuth,
  rejectAdminRegularization,
} from "../lib/api";

type RegStatus = "Pending" | "Approved" | "Rejected";
type StatusFilter = "All" | RegStatus;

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

const STATUS_BADGE: Record<RegStatus, string> = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-600 border-rose-200",
};

function getInitial(name: string) {
  const cleaned = name.replace(/^Adv\.\s+/i, "").trim();
  return cleaned ? cleaned[0].toUpperCase() : "E";
}

function normalizeStatus(raw?: string): RegStatus {
  const s = (raw || "").trim().toLowerCase();
  if (s === "approved") return "Approved";
  if (s === "rejected") return "Rejected";
  return "Pending";
}

function formatDate(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(raw?: string): string {
  if (!raw) return "—";
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function RegularizationPage() {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [statusOverrides, setStatusOverrides] = useState<
    Record<string, RegStatus>
  >({});
  const [rejectTarget, setRejectTarget] =
    useState<RegularizationRequest | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [rejectValidationError, setRejectValidationError] = useState<
    string | null
  >(null);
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
      "regularization",
      "admin",
      statusFilter,
      debouncedSearch,
      page,
      limit,
    ],
    queryFn: () =>
      fetchAdminRegularizations({
        status: statusFilter,
        search: debouncedSearch,
        page,
        limit,
      }),
    enabled: hasToken,
    retry: false,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      approveAdminRegularization(id, { status: "Approved" }),
    onSuccess: async (res, variables) => {
      setStatusOverrides((prev) => ({ ...prev, [variables.id]: "Approved" }));
      await queryClient.invalidateQueries({
        queryKey: ["regularization", "admin"],
      });
      setToastMessage(res?.message || "Regularization request approved.");
      setTimeout(() => setToastMessage(null), 3000);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, review_note }: { id: string; review_note: string }) =>
      rejectAdminRegularization(id, { review_note }),
    onSuccess: async (res, variables) => {
      setStatusOverrides((prev) => ({ ...prev, [variables.id]: "Rejected" }));
      await queryClient.invalidateQueries({
        queryKey: ["regularization", "admin"],
      });
      setRejectTarget(null);
      setReviewNote("");
      setRejectValidationError(null);
      setToastMessage(res?.message || "Regularization request rejected.");
      setTimeout(() => setToastMessage(null), 3000);
    },
  });

  const requests = useMemo<RegularizationRequest[]>(() => {
    if (!data) return [];
    const rows: AdminRegularizationApiRecord[] = Array.isArray(data)
      ? data
      : data.regularizations ?? data.records ?? data.requests ?? data.data ?? [];

    return rows.map((row, idx) => {
      const id = String(row.id ?? `reg-${idx}`);
      const employeeName =
        row.employee_name ||
        row.full_name ||
        row.name ||
        row.user?.full_name ||
        row.user?.name ||
        `Employee #${row.user_id ?? idx + 1}`;

      return {
        id,
        employeeName,
        date: formatDate(row.date || row.attendance_date),
        requestType: row.request_type || row.type || "Regularization",
        inTime: formatDateTime(row.requested_check_in || row.login_time),
        outTime: formatDateTime(row.requested_check_out || row.logout_time),
        reason: row.reason || "—",
        status: statusOverrides[id] ?? normalizeStatus(row.status),
      };
    });
  }, [data, statusOverrides]);

  const paginationMeta = useMemo(() => {
    const total =
      data?.total ??
      data?.total_records ??
      data?.pagination?.total ??
      data?.pagination?.total_records ??
      requests.length;
    const totalPages =
      data?.totalPages ??
      data?.total_pages ??
      data?.pagination?.totalPages ??
      data?.pagination?.total_pages ??
      Math.max(1, Math.ceil(total / limit));
    return { total, totalPages };
  }, [data, requests.length, limit]);

  const handleApprove = (id: string) => {
    approveMutation.reset();
    approveMutation.mutate({ id });
  };

  const openRejectModal = (req: RegularizationRequest) => {
    setRejectTarget(req);
    setReviewNote("");
    setRejectValidationError(null);
    rejectMutation.reset();
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setRejectValidationError(null);
    if (!reviewNote.trim()) {
      setRejectValidationError("Please enter a review note before rejecting.");
      return;
    }
    rejectMutation.mutate({
      id: rejectTarget.id,
      review_note: reviewNote.trim(),
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[#14243B]">
            <span>Attendance Regularization</span>
            {isFetching && !isLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            )}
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
            placeholder="Search employee name, email or reason..."
            className="w-full rounded-xl border border-[#E2D9C5] bg-white py-2.5 pl-10 pr-4 text-sm text-[#14243B] placeholder:text-[#9AA3B2] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
          />
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Filter className="h-4 w-4 text-[#5C667A]" />
          <select
            aria-label="Status Filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as StatusFilter);
              setPage(1);
            }}
            className="rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-sm font-medium text-[#14243B] transition focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
          >
            <option value="All">All</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Loading & Error States */}
      {hasToken && isLoading && (
        <div className="flex items-center justify-center gap-2.5 rounded-2xl border border-[#E6DFCE] bg-white py-12 text-sm font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
          <span>Loading regularization requests...</span>
        </div>
      )}

      {isError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            {error instanceof Error
              ? error.message
              : "Failed to load regularization requests."}
          </span>
        </div>
      )}

      {approveMutation.isError && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3.5 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
          <span>
            {approveMutation.error instanceof Error
              ? approveMutation.error.message
              : "Failed to approve regularization request."}
          </span>
        </div>
      )}

      {/* Desktop Table */}
      {!isLoading && !isError && (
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
                {requests.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-10 text-center text-sm text-[#6B7280]"
                    >
                      No regularization requests found.
                    </td>
                  </tr>
                ) : (
                  requests.map((req) => (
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
                                disabled={
                                  approveMutation.isPending &&
                                  approveMutation.variables?.id === req.id
                                }
                                onClick={() => handleApprove(req.id)}
                                title="Approve request"
                                aria-label={`Approve ${req.employeeName}`}
                                className="rounded-full p-1 text-emerald-600 transition hover:bg-emerald-50 active:scale-95 disabled:opacity-50"
                              >
                                {approveMutation.isPending &&
                                approveMutation.variables?.id === req.id ? (
                                  <Loader2 className="h-5 w-5 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="h-5 w-5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openRejectModal(req)}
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
      )}

      {/* Mobile Cards */}
      {!isLoading && !isError && (
        <div className="space-y-3 md:hidden">
          {requests.length === 0 ? (
            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-8 text-center text-sm text-[#6B7280]">
              No regularization requests found.
            </div>
          ) : (
            requests.map((req) => (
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
                      <strong className="text-[#14243B]">In:</strong>{" "}
                      {req.inTime}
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
                      disabled={
                        approveMutation.isPending &&
                        approveMutation.variables?.id === req.id
                      }
                      onClick={() => handleApprove(req.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                    >
                      {approveMutation.isPending &&
                      approveMutation.variables?.id === req.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => openRejectModal(req)}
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

      {/* Reject Regularization Modal */}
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
                <h2 className="text-base font-bold text-[#14243B]">
                  Reject Regularization Request
                </h2>
                <p className="mt-0.5 text-xs text-[#5C667A]">
                  {rejectTarget.employeeName} • {rejectTarget.date}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                aria-label="Close reject modal"
                className="rounded-xl p-1 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div>
              <label
                htmlFor="review-note"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]"
              >
                Review Note <span className="text-rose-500">*</span>
              </label>
              <textarea
                id="review-note"
                rows={3}
                value={reviewNote}
                onChange={(e) => setReviewNote(e.target.value)}
                placeholder="Enter reason for rejecting this regularization request..."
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
                      : "Failed to reject regularization request.")}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-xs font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={rejectMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700 disabled:opacity-60"
              >
                {rejectMutation.isPending && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                <span>
                  {rejectMutation.isPending ? "Rejecting..." : "Confirm Reject"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
