"use client";

import React, { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Plus,
  Printer,
  ReceiptIndianRupee,
  Stamp,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { useMember } from "../context/MemberContext";
import { useAuthMe } from "../hooks/useAuthMe";
import {
  ApiExpense,
  createExpense,
  fetchAdminExpenses,
  fetchMyExpenses,
  fetchUsers,
  payAdminExpense,
  verifyAdminExpense,
} from "../lib/api";
import {
  EmployeeExpenseCategory,
  EmployeeExpenseItem,
  EmployeeExpenseStatus,
} from "../types/memberDashboard";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function safeText(val: unknown): string | undefined {
  if (typeof val === "string") {
    return val.trim() || undefined;
  }
  if (typeof val === "number") {
    return String(val);
  }
  if (
    val &&
    typeof val === "object" &&
    "type" in val &&
    "data" in val &&
    val.type === "Buffer" &&
    Array.isArray(val.data)
  ) {
    const bytes = val.data as number[];
    if (bytes.length === 0) return undefined;
    try {
      const decoded = new TextDecoder().decode(new Uint8Array(bytes)).trim();
      if (decoded && /^[\x20-\x7E]+$/.test(decoded)) {
        return decoded;
      }
    } catch {
      // ignore decode error
    }
    return "Attached Bill";
  }
  return undefined;
}

function getStatusBadge(status: EmployeeExpenseStatus) {
  if (status === "Approved") {
    return "border-emerald-200 bg-emerald-50 text-emerald-700";
  }
  if (status === "Rejected") {
    return "border-rose-200 bg-rose-50 text-rose-700";
  }
  return "border-amber-200 bg-amber-50 text-amber-800";
}

export default function ExpensesPage() {
  const queryClient = useQueryClient();
  const {
    currentEmployee,
    submitEmployeeExpense,
    reviewEmployeeExpense,
  } = useMember();
  const { adminUser } = useAuthMe();

  const activeUserName = adminUser?.name || currentEmployee.name;
  const activeUserId = adminUser?.id
    ? String(adminUser.id)
    : currentEmployee.id;
  const isApiEmployee = adminUser?.role?.toLowerCase() === "employee";

  const canReviewExpenses = isApiEmployee
    ? false
    : currentEmployee.isAdmin ||
      currentEmployee.teams.includes("accounts-admin");

  const [statusFilter, setStatusFilter] = useState<
    "All" | EmployeeExpenseStatus
  >("All");
  const [adminStatusFilter, setAdminStatusFilter] = useState<
    "" | "pending" | "verified" | "rejected" | "paid"
  >("");
  const [adminUserIdFilter, setAdminUserIdFilter] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [viewingExpense, setViewingExpense] =
    useState<EmployeeExpenseItem | null>(null);
  const [reviewRemarks, setReviewRemarks] = useState<Record<string, string>>(
    {}
  );
  const [payingExpense, setPayingExpense] =
    useState<EmployeeExpenseItem | null>(null);
  const [payMethod, setPayMethod] = useState("upi");
  const [payTxRef, setPayTxRef] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  // Add Expense Form State
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [docRef, setDocRef] = useState("");
  const [category, setCategory] =
    useState<EmployeeExpenseCategory>("Stamp Duty");
  const [amount, setAmount] = useState("");
  const [paymentDate, setPaymentDate] = useState("2026-12-30");
  const [paymentMethod, setPaymentMethod] = useState("GRAS e-SBTR (UPI)");
  const [receiptRef, setReceiptRef] = useState("");
  const [receiptFileName, setReceiptFileName] = useState("");
  const [receiptPreviewUrl, setReceiptPreviewUrl] = useState("");
  const [billUrl, setBillUrl] = useState("");
  const [notes, setNotes] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const myExpensesQuery = useQuery({
    queryKey: ["my-expenses", activeUserId],
    queryFn: fetchMyExpenses,
    enabled: !canReviewExpenses,
  });

  const adminExpensesQuery = useQuery({
    queryKey: ["admin-expenses", adminStatusFilter, adminUserIdFilter],
    queryFn: () =>
      fetchAdminExpenses({
        status: adminStatusFilter || undefined,
        user_id: adminUserIdFilter || undefined,
      }),
    enabled: canReviewExpenses,
  });

  const adminOrgUsersQuery = useQuery({
    queryKey: ["expense-filter-users"],
    queryFn: () => fetchUsers({ limit: 50 }),
    enabled: canReviewExpenses,
  });

  const apiExpenses: EmployeeExpenseItem[] = useMemo(() => {
    const rawList: ApiExpense[] = canReviewExpenses
      ? adminExpensesQuery.data?.expenses ?? adminExpensesQuery.data?.data ?? []
      : myExpensesQuery.data?.expenses ?? [];
    return rawList.map((e) => {
      const lower = (e.status || "").toLowerCase();
      const normalizedStatus: EmployeeExpenseStatus =
        lower === "approved" || lower === "verified" || lower === "paid"
          ? "Approved"
          : lower === "rejected"
            ? "Rejected"
            : "Pending";
      const billFileText = safeText(e.bill_file);
      const billUrlText =
        typeof e.bill_url === "string" ? e.bill_url : undefined;
      const titleText = safeText(e.title) || "Company Expense";
      const descText = safeText(e.description);
      return {
        id: String(e.id),
        employeeId: safeText(e.user_id) || activeUserId,
        employeeName: safeText(e.employee_name) || activeUserName,
        team: currentEmployee.teams[0] || "conveyancing",
        clientName: titleText,
        documentOrCaseRef: descText || "Expense Claim",
        category: "Other",
        amount: Number(e.amount) || 0,
        paymentDate: e.expense_date ? String(e.expense_date).slice(0, 10) : "—",
        paymentMethod: safeText(e.payment_method) || "Online / Bill",
        receiptRef:
          safeText(e.transaction_ref) || billFileText || String(e.id),
        receiptFileName: billFileText,
        receiptPreviewUrl: billUrlText,
        notes: descText,
        status: normalizedStatus,
        submittedAt: e.created_at
          ? new Date(e.created_at).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "Just now",
        reviewRemarks: safeText(e.verification_note) || safeText(e.remarks),
      };
    });
  }, [
    canReviewExpenses,
    adminExpensesQuery.data,
    myExpensesQuery.data,
    activeUserId,
    activeUserName,
    currentEmployee.teams,
  ]);

  const scopedExpenses = useMemo(() => {
    return apiExpenses;
  }, [apiExpenses]);

  const filteredExpenses = useMemo(() => {
    if (statusFilter === "All") return scopedExpenses;
    return scopedExpenses.filter((e) => e.status === statusFilter);
  }, [scopedExpenses, statusFilter]);

  const metrics = useMemo(() => {
    const totalAmt = scopedExpenses.reduce((sum, e) => sum + e.amount, 0);
    const pending = scopedExpenses.filter((e) => e.status === "Pending");
    const approved = scopedExpenses.filter((e) => e.status === "Approved");
    const rejected = scopedExpenses.filter((e) => e.status === "Rejected");
    return {
      totalCount: scopedExpenses.length,
      totalAmt,
      pendingCount: pending.length,
      pendingAmt: pending.reduce((sum, e) => sum + e.amount, 0),
      approvedCount: approved.length,
      approvedAmt: approved.reduce((sum, e) => sum + e.amount, 0),
      rejectedCount: rejected.length,
    };
  }, [scopedExpenses]);

  const createExpenseMutation = useMutation({
    mutationFn: createExpense,
    onSuccess: (_res, variables) => {
      submitEmployeeExpense({
        clientName: clientName.trim() || variables.title,
        documentOrCaseRef: docRef.trim() || "Company Expense",
        category,
        amount: variables.amount,
        paymentDate: variables.expense_date,
        paymentMethod,
        receiptRef,
        receiptFileName,
        receiptPreviewUrl: billUrl.trim() || receiptPreviewUrl,
        notes: variables.description,
      });
      queryClient.invalidateQueries({ queryKey: ["my-expenses", activeUserId] });
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });

      setTitle("");
      setClientName("");
      setDocRef("");
      setAmount("");
      setReceiptRef("");
      setReceiptFileName("");
      setReceiptPreviewUrl("");
      setBillUrl("");
      setNotes("");
      setIsAddModalOpen(false);
      showToast("Expense submitted to Accountant & Admin for approval.");
    },
  });

  const payExpenseMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        payment_method: string;
        transaction_ref: string;
      };
    }) => payAdminExpense(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
      setPayingExpense(null);
      setPayTxRef("");
      showToast("Expense marked as paid successfully.");
    },
  });

  const handleMarkPaidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingExpense || !payTxRef.trim()) return;
    payExpenseMutation.mutate({
      id: payingExpense.id,
      payload: {
        payment_method: payMethod,
        transaction_ref: payTxRef.trim(),
      },
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmt = Number(amount);
    const resolvedTitle =
      title.trim() ||
      (clientName.trim() ? `${category} - ${clientName.trim()}` : category);
    if (!resolvedTitle || !numericAmt || numericAmt <= 0) return;

    const resolvedDescription =
      notes.trim() ||
      [clientName.trim(), docRef.trim(), paymentMethod]
        .filter(Boolean)
        .join(" • ") ||
      resolvedTitle;

    createExpenseMutation.mutate({
      title: resolvedTitle,
      description: resolvedDescription,
      amount: numericAmt,
      expense_date: paymentDate,
      bill_file: receiptFileName || receiptRef || undefined,
      bill_url: billUrl.trim() || receiptPreviewUrl || undefined,
    });
  };

  const verifyExpenseMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        status: "verified" | "rejected";
        verification_note: string;
      };
    }) => verifyAdminExpense(id, payload),
    onSuccess: (_res, variables) => {
      reviewEmployeeExpense(
        variables.id,
        variables.payload.status === "verified" ? "Approved" : "Rejected",
        variables.payload.verification_note
      );
      setReviewRemarks((prev) => {
        const next = { ...prev };
        delete next[variables.id];
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ["admin-expenses"] });
      queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
      showToast(
        variables.payload.status === "verified"
          ? "Expense verified successfully."
          : "Expense rejected."
      );
    },
    onError: (err) => {
      showToast(
        err instanceof Error ? err.message : "Failed to update verification."
      );
    },
  });

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E5A32E] to-[#C88212] text-white shadow-sm">
            <ReceiptIndianRupee className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Expenses &amp; Stamp Duty Claims
            </h1>
            <p className="text-sm text-slate-500">
              {canReviewExpenses
                ? "Review and approve stamp duty & out-of-pocket expenses submitted by employees"
                : "Submit stamp duty, court fee & registration payments for Accountant / Admin approval"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            createExpenseMutation.reset();
            setIsAddModalOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#CA8E1F] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </button>
      </div>

      {/* 4 Clickable Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setStatusFilter("All")}
          className={`rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "All"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/40"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-slate-500">Total Claims</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 text-[#14243B]">
              <ReceiptIndianRupee className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14243B]">
            {formatINR(metrics.totalAmt)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {metrics.totalCount} submitted
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === "Pending" ? "All" : "Pending")
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "Pending"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/40"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-slate-500">
              Pending Approval
            </p>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#CA8E1F]">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14243B]">
            {formatINR(metrics.pendingAmt)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {metrics.pendingCount} awaiting review
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === "Approved" ? "All" : "Approved")
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "Approved"
              ? "border-emerald-500 ring-1 ring-emerald-500/30"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-slate-500">Approved</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14243B]">
            {formatINR(metrics.approvedAmt)}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {metrics.approvedCount} approved
          </p>
        </button>

        <button
          type="button"
          onClick={() =>
            setStatusFilter(statusFilter === "Rejected" ? "All" : "Rejected")
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition hover:-translate-y-0.5 hover:shadow-md ${
            statusFilter === "Rejected"
              ? "border-rose-500 ring-1 ring-rose-500/30"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-slate-500">Rejected</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <XCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 text-2xl font-bold text-[#14243B]">
            {metrics.rejectedCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Needs correction / receipt
          </p>
        </button>
      </div>

      {/* Admin Filters Bar (GET /api/expenses/admin) */}
      {canReviewExpenses && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/75 p-3 shadow-xs backdrop-blur-2xl">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { value: "", label: "All Statuses" },
                { value: "pending", label: "Pending" },
                { value: "verified", label: "Verified" },
                { value: "rejected", label: "Rejected" },
                { value: "paid", label: "Paid" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.value || "all"}
                type="button"
                onClick={() => setAdminStatusFilter(opt.value)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  adminStatusFilter === opt.value
                    ? "bg-[#CA8E1F] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={adminUserIdFilter}
              onChange={(e) => setAdminUserIdFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#CA8E1F]"
            >
              <option value="">All Employees</option>
              {(adminOrgUsersQuery.data?.employees ?? []).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Expenses List */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredExpenses.map((exp) => (
          <div
            key={exp.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-xs backdrop-blur-2xl"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0] border border-[#D99B26]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#B47B14]">
                  <Stamp className="h-3 w-3" />
                  {exp.category}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getStatusBadge(
                    exp.status
                  )}`}
                >
                  {exp.status}
                </span>
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-2">
                <h3 className="text-base font-bold text-[#14243B]">
                  {exp.clientName}
                </h3>
                <span className="text-lg font-bold text-[#14243B]">
                  {formatINR(exp.amount)}
                </span>
              </div>

              <p className="mt-0.5 text-xs text-slate-600">
                {exp.documentOrCaseRef}
              </p>

              <div className="mt-2.5 grid grid-cols-2 gap-2 rounded-xl bg-slate-50/80 p-2.5 text-[11px] text-slate-600">
                <div>
                  <span className="text-slate-400">Paid By:</span>{" "}
                  <span className="font-semibold text-[#14243B]">
                    {exp.employeeName}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Date:</span>{" "}
                  <span className="font-semibold text-[#14243B]">
                    {exp.paymentDate}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Method:</span>{" "}
                  <span>{exp.paymentMethod}</span>
                </div>
                <div>
                  <span className="text-slate-400">Receipt:</span>{" "}
                  <span className="font-medium text-[#14243B]">
                    {exp.receiptRef || "—"}
                  </span>
                </div>
              </div>

              {exp.notes && (
                <p className="mt-2 text-xs text-slate-600">{exp.notes}</p>
              )}

              {exp.reviewRemarks && (
                <div className="mt-2 rounded-lg bg-slate-100/80 px-3 py-1.5 text-[11px] text-slate-700">
                  <span className="font-semibold text-[#14243B]">
                    {exp.reviewedBy || "Accountant"}:{" "}
                  </span>
                  {exp.reviewRemarks}
                </div>
              )}
            </div>

            {/* Card Footer: View Receipt + Accountant/Admin Approval Controls */}
            <div className="mt-4 space-y-2.5 border-t border-slate-100 pt-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400">
                  {exp.receiptFileName || exp.receiptRef || "Challan Receipt"}
                </span>
                <button
                  type="button"
                  onClick={() => setViewingExpense(exp)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#CA8E1F]" />
                  View
                </button>
              </div>

              {canReviewExpenses && exp.status === "Pending" && (
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={reviewRemarks[exp.id] || ""}
                    onChange={(e) =>
                      setReviewRemarks((prev) => ({
                        ...prev,
                        [exp.id]: e.target.value,
                      }))
                    }
                    placeholder="Approval remarks (optional)..."
                    className="min-w-0 flex-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                  <button
                    type="button"
                    disabled={
                      verifyExpenseMutation.isPending &&
                      verifyExpenseMutation.variables?.id === exp.id
                    }
                    onClick={() =>
                      verifyExpenseMutation.mutate({
                        id: exp.id,
                        payload: {
                          status: "verified",
                          verification_note:
                            reviewRemarks[exp.id]?.trim() ||
                            "Verified by Admin",
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3.5 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <Check className="h-3 w-3" />
                    {verifyExpenseMutation.isPending &&
                    verifyExpenseMutation.variables?.id === exp.id &&
                    verifyExpenseMutation.variables?.payload.status ===
                      "verified"
                      ? "Verifying..."
                      : "Approve"}
                  </button>
                  <button
                    type="button"
                    disabled={
                      verifyExpenseMutation.isPending &&
                      verifyExpenseMutation.variables?.id === exp.id
                    }
                    onClick={() =>
                      verifyExpenseMutation.mutate({
                        id: exp.id,
                        payload: {
                          status: "rejected",
                          verification_note:
                            reviewRemarks[exp.id]?.trim() ||
                            "Receipt verification required.",
                        },
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <X className="h-3 w-3" />
                    {verifyExpenseMutation.isPending &&
                    verifyExpenseMutation.variables?.id === exp.id &&
                    verifyExpenseMutation.variables?.payload.status ===
                      "rejected"
                      ? "Rejecting..."
                      : "Reject"}
                  </button>
                </div>
              )}

              {canReviewExpenses && exp.status === "Approved" && (
                <div className="flex items-center justify-between gap-2 pt-1">
                  {(() => {
                    const rawList =
                      adminExpensesQuery.data?.expenses ??
                      adminExpensesQuery.data?.data ??
                      [];
                    const rawMatch = rawList.find(
                      (r) => String(r.id) === exp.id
                    );
                    const isPaid =
                      (rawMatch?.status || "").toLowerCase() === "paid";
                    if (isPaid) {
                      return (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Paid
                        </span>
                      );
                    }
                    return (
                      <button
                        type="button"
                        onClick={() => {
                          payExpenseMutation.reset();
                          setPayMethod("upi");
                          setPayTxRef("");
                          setPayingExpense(exp);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-3.5 py-1.5 text-[11px] font-semibold text-white transition hover:bg-[#1e3557]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#C5A065]" />
                        Mark as Paid
                      </button>
                    );
                  })()}
                </div>
              )}
            </div>
          </div>
        ))}

        {filteredExpenses.length === 0 && (
          <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white/75 p-10 text-center text-xs text-slate-500">
            No expense claims match this filter.
          </div>
        )}
      </div>

      {/* Add Expense Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setIsAddModalOpen(false)}
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Add Expense / Stamp Duty Payment
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Expense Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Court Visit Travel"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Client Name
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., Rahul Sharma (optional for company travel)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Document / Case Reference
                </label>
                <input
                  type="text"
                  value={docRef}
                  onChange={(e) => setDocRef(e.target.value)}
                  placeholder="e.g., CNV-2026-104 (Agreement to Sale)"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Expense Type
                  </label>
                  <select
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as EmployeeExpenseCategory)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="Stamp Duty">Stamp Duty</option>
                    <option value="Registration Fee">Registration Fee</option>
                    <option value="Court Fee">Court Fee</option>
                    <option value="Notarization">Notarization</option>
                    <option value="Travel & Field">Travel &amp; Field</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Amount Paid (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="12500"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="GRAS e-SBTR (UPI)">
                      GRAS e-SBTR (UPI)
                    </option>
                    <option value="GRAS Challan (NetBanking)">
                      GRAS Challan (NetBanking)
                    </option>
                    <option value="e-Court Fee (UPI)">
                      e-Court Fee (UPI)
                    </option>
                    <option value="Cash">Cash</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Challan / Receipt Reference
                </label>
                <input
                  type="text"
                  value={receiptRef}
                  onChange={(e) => setReceiptRef(e.target.value)}
                  placeholder="e.g., GRAS-MH-8841209"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Attach Receipt (Image / PDF)
                </label>
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-2 text-slate-600 hover:border-[#CA8E1F]">
                  <span className="inline-flex items-center gap-2 truncate">
                    <Upload className="h-3.5 w-3.5 text-[#CA8E1F]" />
                    {receiptFileName || "Choose receipt file..."}
                  </span>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setReceiptFileName(file.name);
                      setReceiptPreviewUrl(URL.createObjectURL(file));
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Bill URL (Optional)
                </label>
                <input
                  type="url"
                  value={billUrl}
                  onChange={(e) => setBillUrl(e.target.value)}
                  placeholder="https://example.com/receipt.pdf"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Description / Notes
                </label>
                <textarea
                  rows={2}
                  required
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., Auto/Cab fare to High Court or stamp duty details..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              {createExpenseMutation.isError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {createExpenseMutation.error instanceof Error
                    ? createExpenseMutation.error.message
                    : "Failed to submit expense."}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createExpenseMutation.isPending}
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14] disabled:opacity-60"
              >
                {createExpenseMutation.isPending
                  ? "Submitting..."
                  : "Submit Expense"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View Receipt Dialog */}
      {viewingExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF7F0] border border-[#D99B26]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#B47B14]">
                  <Stamp className="h-3 w-3" />
                  {viewingExpense.category} Receipt
                </span>
                <h3 className="mt-1.5 text-base font-bold text-[#14243B]">
                  {viewingExpense.clientName} —{" "}
                  {formatINR(viewingExpense.amount)}
                </h3>
                <p className="text-xs text-slate-500">
                  Submitted by {viewingExpense.employeeName} on{" "}
                  {viewingExpense.paymentDate}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewingExpense(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Receipt Visual / Uploaded File Preview */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/80 p-4 text-xs">
              {viewingExpense.receiptPreviewUrl &&
              !viewingExpense.receiptFileName?.toLowerCase().endsWith(".pdf") ? (
                <div className="mb-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <img
                    src={viewingExpense.receiptPreviewUrl}
                    alt={viewingExpense.receiptFileName || "Expense receipt"}
                    className="max-h-64 w-full object-contain"
                  />
                </div>
              ) : (
                <div className="mb-3 rounded-lg border border-dashed border-[#D99B26]/50 bg-white p-4 text-center">
                  <FileText className="mx-auto h-8 w-8 text-[#CA8E1F]" />
                  <div className="mt-1.5 font-bold text-[#14243B]">
                    {viewingExpense.receiptFileName ||
                      `${viewingExpense.category.replace(/\s+/g, "_")}_Receipt.pdf`}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Reference: {viewingExpense.receiptRef || "N/A"}
                  </div>
                </div>
              )}

              <div className="space-y-2 border-t border-slate-200/80 pt-3">
                <div className="flex justify-between">
                  <span className="text-slate-500">Document / Case</span>
                  <span className="font-semibold text-[#14243B]">
                    {viewingExpense.documentOrCaseRef}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-semibold text-[#14243B]">
                    {viewingExpense.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Challan / Txn Ref</span>
                  <span className="font-semibold text-[#14243B]">
                    {viewingExpense.receiptRef || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadge(
                      viewingExpense.status
                    )}`}
                  >
                    {viewingExpense.status}
                  </span>
                </div>
                {viewingExpense.notes && (
                  <div className="rounded-lg bg-white p-2.5 text-slate-700">
                    <span className="font-semibold text-[#14243B]">Notes: </span>
                    {viewingExpense.notes}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-[#14243B] hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>

              <div className="flex items-center gap-2">
                {canReviewExpenses && viewingExpense.status === "Pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        reviewEmployeeExpense(
                          viewingExpense.id,
                          "Approved",
                          "Receipt verified & approved."
                        );
                        setViewingExpense(null);
                        showToast(
                          `Approved ${viewingExpense.employeeName}'s expense.`
                        );
                      }}
                      className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        reviewEmployeeExpense(
                          viewingExpense.id,
                          "Rejected",
                          "Receipt invalid or unclear."
                        );
                        setViewingExpense(null);
                        showToast(
                          `Rejected ${viewingExpense.employeeName}'s expense.`
                        );
                      }}
                      className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      Reject
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setViewingExpense(null)}
                  className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Mark Expense as Paid Modal (PATCH /api/expenses/admin/{id}/pay) */}
      {payingExpense && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setPayingExpense(null)}
        >
          <form
            onSubmit={handleMarkPaidSubmit}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#14243B]">
                  Mark Expense as Paid
                </h3>
                <p className="text-xs text-slate-500">
                  {payingExpense.clientName} •{" "}
                  {formatINR(payingExpense.amount)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingExpense(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Payment Method
                </label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  <option value="upi">UPI</option>
                  <option value="bank_transfer">Bank Transfer (NEFT/RTGS)</option>
                  <option value="cash">Cash</option>
                  <option value="cheque">Cheque</option>
                  <option value="card">Corporate Card</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Transaction Reference
                </label>
                <input
                  type="text"
                  required
                  value={payTxRef}
                  onChange={(e) => setPayTxRef(e.target.value)}
                  placeholder="e.g., UPI-987654321"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              {payExpenseMutation.isError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {payExpenseMutation.error instanceof Error
                    ? payExpenseMutation.error.message
                    : "Failed to mark expense as paid."}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayingExpense(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={payExpenseMutation.isPending}
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14] disabled:opacity-60"
              >
                {payExpenseMutation.isPending ? "Saving..." : "Confirm Payment"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
