"use client";

import React, { useMemo, useState } from "react";
import {
  BadgeCheck,
  Ban,
  BarChart3,
  BellRing,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck2,
  FileSpreadsheet,
  IndianRupee,
  PauseCircle,
  Plus,
  ReceiptIndianRupee,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useMember } from "../../context/MemberContext";
import {
  AssignedDocumentItem,
  FinancialClearanceStatus,
  QuotationStatus,
} from "../../types/memberDashboard";

type KpiFilter =
  | "all"
  | "pending-quotes"
  | "in-progress-quotes"
  | "pending-payments"
  | "payments-received"
  | "outstanding"
  | "pending-clearance"
  | "completed-tx";

const MONTHLY_REVENUE_DATA = [
  { month: "Jul", collected: 145000, pending: 22000 },
  { month: "Aug", collected: 168000, pending: 18000 },
  { month: "Sep", collected: 152000, pending: 31000 },
  { month: "Oct", collected: 210000, pending: 25000 },
  { month: "Nov", collected: 194000, pending: 28000 },
  { month: "Dec", collected: 238000, pending: 41500 },
];

const revenueChartConfig = {
  collected: { label: "Collected (₹)", color: "#CA8E1F" },
  pending: { label: "Pending (₹)", color: "#4B83E5" },
} satisfies ChartConfig;

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getQuotationBadge(status?: QuotationStatus) {
  switch (status) {
    case "Accepted":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Finalized":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "In Progress":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Revised":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "Rejected":
      return "border-rose-200 bg-rose-50 text-rose-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

function getClearanceBadge(status?: FinancialClearanceStatus) {
  switch (status) {
    case "Approved":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Hold":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Rejected":
      return "border-rose-200 bg-rose-50 text-rose-700";
    default:
      return "border-purple-200 bg-purple-50 text-purple-700";
  }
}

export default function FinanceDashboard() {
  const {
    employees,
    currentEmployee,
    documents,
    tasks,
    financeTransactions,
    hasPermission,
    prepareQuotation,
    recordPayment,
    verifyPayment,
    updateFinancialClearance,
    generateInvoice,
    sendPaymentReminder,
    toggleTaskStatus,
  } = useMember();

  const [kpiFilter, setKpiFilter] = useState<KpiFilter>("all");
  const [toast, setToast] = useState<string | null>(null);

  // Modals
  const [quotationDoc, setQuotationDoc] = useState<AssignedDocumentItem | null>(
    null
  );
  const [quoteAmount, setQuoteAmount] = useState("");
  const [quoteStatus, setQuoteStatus] =
    useState<QuotationStatus>("Finalized");
  const [quoteRemarks, setQuoteRemarks] = useState("");

  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [payDocId, setPayDocId] = useState(documents[0]?.id || "");
  const [payAmount, setPayAmount] = useState("");
  const [payMethod, setPayMethod] = useState("UPI (Google Pay)");
  const [payRef, setPayRef] = useState("");

  const [invoiceDoc, setInvoiceDoc] = useState<AssignedDocumentItem | null>(
    null
  );
  const [clearanceRemarks, setClearanceRemarks] = useState<
    Record<string, string>
  >({});

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const getEmployeeName = (id: string) =>
    employees.find((e) => e.id === id)?.name || "Unassigned";

  // Finance KPI metrics computed from the central documents & transactions
  const metrics = useMemo(() => {
    const pendingQuotes = documents.filter(
      (d) =>
        d.quotationStatus === "Pending Request" || !d.quotationStatus
    ).length;
    const inProgressQuotes = documents.filter(
      (d) =>
        d.quotationStatus === "In Progress" ||
        d.quotationStatus === "Revised"
    ).length;
    const pendingPayments = documents.filter(
      (d) => d.paymentStatus === "Pending" || d.paymentStatus === "Partial"
    ).length;
    const paymentsReceived = documents.reduce(
      (sum, d) => sum + (d.amountReceived || 0),
      0
    );
    const totalQuoted = documents.reduce(
      (sum, d) => sum + (d.quotationAmount || 0),
      0
    );
    const outstandingAmount = Math.max(0, totalQuoted - paymentsReceived);
    const pendingClearances = documents.filter(
      (d) => d.financialClearance !== "Approved"
    ).length;
    const completedTx = financeTransactions.filter(
      (t) => t.paymentStatus === "Verified"
    ).length;

    return {
      pendingQuotes,
      inProgressQuotes,
      pendingPayments,
      paymentsReceived,
      totalQuoted,
      outstandingAmount,
      pendingClearances,
      completedTx,
    };
  }, [documents, financeTransactions]);

  const filteredDocuments = useMemo(() => {
    switch (kpiFilter) {
      case "pending-quotes":
        return documents.filter(
          (d) =>
            d.quotationStatus === "Pending Request" || !d.quotationStatus
        );
      case "in-progress-quotes":
        return documents.filter(
          (d) =>
            d.quotationStatus === "In Progress" ||
            d.quotationStatus === "Revised"
        );
      case "pending-payments":
      case "outstanding":
        return documents.filter(
          (d) => d.paymentStatus === "Pending" || d.paymentStatus === "Partial"
        );
      case "payments-received":
        return documents.filter((d) => (d.amountReceived || 0) > 0);
      case "pending-clearance":
        return documents.filter((d) => d.financialClearance !== "Approved");
      case "completed-tx":
        return documents.filter((d) => d.paymentVerified);
      default:
        return documents;
    }
  }, [documents, kpiFilter]);

  const myFinanceTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.team === "accounts-admin" &&
        (currentEmployee.isAdmin || t.assignedToId === currentEmployee.id)
    );
  }, [tasks, currentEmployee]);

  const filteredTransactions = useMemo(() => {
    if (kpiFilter === "completed-tx") {
      return financeTransactions.filter((t) => t.paymentStatus === "Verified");
    }
    if (kpiFilter === "pending-payments" || kpiFilter === "outstanding") {
      return financeTransactions.filter((t) => t.paymentStatus !== "Verified");
    }
    return financeTransactions;
  }, [financeTransactions, kpiFilter]);

  const openQuotationModal = (doc: AssignedDocumentItem) => {
    setQuotationDoc(doc);
    setQuoteAmount(String(doc.quotationAmount || 15000));
    setQuoteStatus(
      doc.quotationStatus === "Pending Request"
        ? "Finalized"
        : doc.quotationStatus || "Finalized"
    );
    setQuoteRemarks(doc.financialRemarks || "");
  };

  const handleQuotationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quotationDoc) return;
    const amt = Number(quoteAmount);
    if (!amt || amt <= 0) return;
    prepareQuotation(quotationDoc.id, amt, quoteStatus, quoteRemarks);
    setQuotationDoc(null);
    showToast(
      `Quotation for ${quotationDoc.clientName} updated (${quoteStatus}).`
    );
  };

  const handleRecordPaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(payAmount);
    if (!payDocId || !amt || amt <= 0) return;
    recordPayment(payDocId, amt, payMethod, payRef);
    setPayAmount("");
    setPayRef("");
    setIsPaymentModalOpen(false);
    showToast("Payment recorded and queued for verification.");
  };

  const handleQuickGenerateInvoice = () => {
    const target =
      filteredDocuments.find((d) => !d.invoiceNumber) || filteredDocuments[0];
    if (!target) return;
    const inv = generateInvoice(target.id);
    if (inv) {
      setInvoiceDoc({ ...target, invoiceNumber: inv });
      showToast(`Invoice ${inv} generated for ${target.clientName}.`);
    }
  };

  const kpiCards: Array<{
    id: KpiFilter;
    label: string;
    value: string | number;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    subtitle: string;
  }> = [
    {
      id: "pending-quotes",
      label: "Pending Quotation Requests",
      value: metrics.pendingQuotes,
      icon: ReceiptIndianRupee,
      iconBg: "bg-amber-50 text-[#CA8E1F]",
      subtitle: "Awaiting quote",
    },
    {
      id: "in-progress-quotes",
      label: "Quotations in Progress",
      value: metrics.inProgressQuotes,
      icon: FileSpreadsheet,
      iconBg: "bg-blue-50 text-blue-600",
      subtitle: "Draft / Revised",
    },
    {
      id: "pending-payments",
      label: "Pending Payments",
      value: metrics.pendingPayments,
      icon: Clock,
      iconBg: "bg-rose-50 text-rose-600",
      subtitle: "Unpaid / Partial",
    },
    {
      id: "payments-received",
      label: "Payments Received",
      value: formatINR(metrics.paymentsReceived),
      icon: Wallet,
      iconBg: "bg-emerald-50 text-emerald-600",
      subtitle: "Collected total",
    },
    {
      id: "outstanding",
      label: "Outstanding Amount",
      value: formatINR(metrics.outstandingAmount),
      icon: IndianRupee,
      iconBg: "bg-orange-50 text-orange-600",
      subtitle: "Receivable balance",
    },
    {
      id: "pending-clearance",
      label: "Pending Financial Clearances",
      value: metrics.pendingClearances,
      icon: ShieldCheck,
      iconBg: "bg-purple-50 text-purple-600",
      subtitle: "Awaiting clearance",
    },
    {
      id: "completed-tx",
      label: "Completed Transactions",
      value: metrics.completedTx,
      icon: CheckCircle2,
      iconBg: "bg-slate-100 text-[#14243B]",
      subtitle: "Verified entries",
    },
  ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* 7 Clickable KPI Cards */}
      <div className="animate-reveal-delay-1 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isSelected = kpiFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setKpiFilter(isSelected ? "all" : card.id)
              }
              className={`group relative overflow-hidden rounded-2xl border bg-white/65 backdrop-blur-4xl p-3.5 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isSelected
                  ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/40"
                  : "border-slate-200/80 hover:border-[#C5A065]/60"
              }`}
            >
              <div className="flex items-start justify-between gap-1.5">
                <p className="text-[11px] font-medium leading-tight text-slate-500">
                  {card.label}
                </p>
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${card.iconBg} transition-transform duration-200 group-hover:scale-110`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
              </div>
              <p className="mt-2 truncate text-lg sm:text-xl font-bold text-[#14243B]">
                {card.value}
              </p>
              <p className="mt-0.5 text-[10px] text-slate-400">
                {card.subtitle}
              </p>
            </button>
          );
        })}
      </div>

      {/* Quick Actions Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#14243B]">
                Quick Actions
              </h2>
              <p className="text-xs text-slate-500">
                Financial workflow actions (legal draft editing is restricted)
              </p>
            </div>
            {kpiFilter !== "all" && (
              <button
                type="button"
                onClick={() => setKpiFilter("all")}
                className="rounded-full bg-[#FAF7F0] border border-[#D99B26]/50 px-3 py-1 text-[11px] font-semibold text-[#B47B14] hover:bg-white"
              >
                Clear Filter ✕
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasPermission("manage_quotations")}
              onClick={() =>
                filteredDocuments[0] && openQuotationModal(filteredDocuments[0])
              }
              className="inline-flex items-center gap-1.5 rounded-full bg-[#CA8E1F] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14] disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Quotation
            </button>

            <button
              type="button"
              disabled={!hasPermission("manage_quotations")}
              onClick={() => setIsPaymentModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F] disabled:opacity-45"
            >
              <CreditCard className="h-3.5 w-3.5 text-blue-600" />
              Record Payment
            </button>

            <button
              type="button"
              disabled={!hasPermission("verify_payment")}
              onClick={() => {
                const unverified = documents.find(
                  (d) => (d.amountReceived || 0) > 0 && !d.paymentVerified
                );
                if (unverified) {
                  verifyPayment(unverified.id);
                  showToast(`Payment verified for ${unverified.clientName}.`);
                } else {
                  showToast("All received payments are already verified.");
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-emerald-400 disabled:opacity-45"
            >
              <BadgeCheck className="h-3.5 w-3.5 text-emerald-600" />
              Verify Payment
            </button>

            <button
              type="button"
              disabled={!hasPermission("generate_invoice")}
              onClick={handleQuickGenerateInvoice}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F] disabled:opacity-45"
            >
              <FileCheck2 className="h-3.5 w-3.5 text-[#CA8E1F]" />
              Generate Invoice
            </button>

            <button
              type="button"
              disabled={!hasPermission("approve_financial_clearance")}
              onClick={() => {
                const ready = documents.find(
                  (d) =>
                    d.paymentVerified && d.financialClearance !== "Approved"
                );
                if (ready) {
                  updateFinancialClearance(
                    ready.id,
                    "Approved",
                    "Cleared by Finance; executive notified to draft."
                  );
                  showToast(
                    `Financial clearance granted for ${ready.clientName}.`
                  );
                } else {
                  showToast(
                    "Verify a payment first before granting financial clearance."
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1e3556] disabled:opacity-45"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#D99B26]" />
              Approve Document Work
            </button>

            <button
              type="button"
              disabled={!hasPermission("send_payment_reminder")}
              onClick={() => {
                const pending = documents.find(
                  (d) => d.paymentStatus !== "Paid"
                );
                if (pending) {
                  sendPaymentReminder(pending.id);
                  showToast(
                    `Payment reminder sent to ${pending.clientName}.`
                  );
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-rose-300 disabled:opacity-45"
            >
              <BellRing className="h-3.5 w-3.5 text-rose-600" />
              Send Payment Reminder
            </button>
          </div>
        </div>
      </div>

      {/* Row 1: Quotation Requests + My Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Quotation Requests */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                Quotation Requests
              </h3>
              <p className="text-xs text-slate-500">
                Central conveyancing document quotation queue
              </p>
            </div>
            <span className="rounded-full bg-[#FAF7F0] border border-[#D99B26]/40 px-2.5 py-0.5 text-[11px] font-semibold text-[#B47B14]">
              {filteredDocuments.length} records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 text-[11px] font-semibold text-slate-500">
                <tr>
                  <th className="pb-2.5 pr-3">Client / Doc ID</th>
                  <th className="pb-2.5 pr-3">Document Type</th>
                  <th className="pb-2.5 pr-3">Executive</th>
                  <th className="pb-2.5 pr-3">Requested</th>
                  <th className="pb-2.5 pr-3">Amount</th>
                  <th className="pb-2.5 pr-3">Status</th>
                  <th className="pb-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((doc) => (
                  <tr key={doc.id} className="hover:bg-white/60">
                    <td className="py-3 pr-3">
                      <div className="font-bold text-[#14243B]">
                        {doc.clientName}
                      </div>
                      <div className="text-[10px] font-semibold text-[#B47B14]">
                        {doc.caseNumber}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">
                      {doc.category}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {getEmployeeName(doc.assignedToId)}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap text-slate-500">
                      {doc.quotationRequestedDate || "28 Dec 2026"}
                    </td>
                    <td className="py-3 pr-3 font-bold text-[#14243B]">
                      {formatINR(doc.quotationAmount || 0)}
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getQuotationBadge(
                          doc.quotationStatus
                        )}`}
                      >
                        {doc.quotationStatus || "Pending Request"}
                      </span>
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={!hasPermission("manage_quotations")}
                        onClick={() => openQuotationModal(doc)}
                        className="rounded-lg bg-[#CA8E1F] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#B47B14] disabled:opacity-45"
                      >
                        Prepare Quotation
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. My Tasks */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">My Tasks</h3>
              <p className="text-xs text-slate-500">
                Assigned finance &amp; clearance tasks
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#14243B]">
              {myFinanceTasks.filter((t) => t.status !== "Completed").length}{" "}
              open
            </span>
          </div>

          <div className="space-y-2.5">
            {myFinanceTasks.map((task) => {
              const done = task.status === "Completed";
              return (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
                >
                  <button
                    type="button"
                    disabled={!hasPermission("complete_task")}
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white text-transparent hover:border-[#CA8E1F]"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-semibold ${
                        done
                          ? "text-slate-400 line-through"
                          : "text-[#14243B]"
                      }`}
                    >
                      {task.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {task.clientName} • Due {task.dueDate}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      task.priority === "High"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 2: Payment Verification + Financial Clearance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 3. Payment Verification */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                Payment Verification
              </h3>
              <p className="text-xs text-slate-500">
                Verify client payments against quotation amounts
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {filteredDocuments.slice(0, 5).map((doc) => {
              const quoted = doc.quotationAmount || 0;
              const received = doc.amountReceived || 0;
              const remaining = Math.max(0, quoted - received);

              return (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-200/80 bg-white/80 p-3.5 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-[#14243B]">
                        {doc.clientName}
                      </span>{" "}
                      <span className="text-[11px] text-slate-400">
                        • {doc.caseNumber}
                      </span>
                    </div>
                    {doc.paymentVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        <BadgeCheck className="h-3 w-3" />
                        Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={
                          !hasPermission("verify_payment") || received === 0
                        }
                        onClick={() => {
                          verifyPayment(doc.id);
                          showToast(`Payment verified for ${doc.clientName}.`);
                        }}
                        className="rounded-full bg-[#14243B] px-3 py-1 text-[10px] font-semibold text-white hover:bg-[#1e3556] disabled:opacity-40"
                      >
                        Verify Payment
                      </button>
                    )}
                  </div>

                  <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-lg bg-slate-50/80 p-2 text-[11px]">
                    <div>
                      <span className="text-slate-400">Quoted:</span>{" "}
                      <span className="font-bold text-[#14243B]">
                        {formatINR(quoted)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Received:</span>{" "}
                      <span className="font-bold text-emerald-700">
                        {formatINR(received)}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400">Balance:</span>{" "}
                      <span className="font-bold text-rose-600">
                        {formatINR(remaining)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      Method: {doc.paymentMethod || "Awaiting payment"}
                    </span>
                    <span>Ref: {doc.transactionReference || "—"}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Financial Clearance */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                Financial Clearance
              </h3>
              <p className="text-xs text-slate-500">
                Separate from legal approval — notifies executive to start
                drafting
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {filteredDocuments.slice(0, 5).map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate font-bold text-[#14243B]">
                      {doc.documentTitle}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {doc.clientName} • Payment:{" "}
                      <span className="font-semibold text-[#14243B]">
                        {doc.paymentStatus || "Pending"}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getClearanceBadge(
                      doc.financialClearance
                    )}`}
                  >
                    {doc.financialClearance || "Pending"}
                  </span>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={
                      clearanceRemarks[doc.id] ?? doc.financialRemarks ?? ""
                    }
                    onChange={(e) =>
                      setClearanceRemarks((prev) => ({
                        ...prev,
                        [doc.id]: e.target.value,
                      }))
                    }
                    placeholder="Add financial clearance remarks..."
                    className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />

                  <button
                    type="button"
                    disabled={!hasPermission("approve_financial_clearance")}
                    onClick={() => {
                      updateFinancialClearance(
                        doc.id,
                        "Approved",
                        clearanceRemarks[doc.id]
                      );
                      showToast(
                        `Financial clearance approved for ${doc.clientName}.`
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[10px] font-semibold text-white hover:bg-emerald-700 disabled:opacity-45"
                  >
                    <Check className="h-3 w-3" />
                    Approve Work
                  </button>
                  <button
                    type="button"
                    disabled={!hasPermission("approve_financial_clearance")}
                    onClick={() => {
                      updateFinancialClearance(
                        doc.id,
                        "Hold",
                        clearanceRemarks[doc.id]
                      );
                      showToast(`Placed ${doc.clientName} on financial hold.`);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2 py-1.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-45"
                  >
                    <PauseCircle className="h-3 w-3" />
                    Hold
                  </button>
                  <button
                    type="button"
                    disabled={!hasPermission("approve_financial_clearance")}
                    onClick={() => {
                      updateFinancialClearance(
                        doc.id,
                        "Rejected",
                        clearanceRemarks[doc.id]
                      );
                      showToast(
                        `Financial clearance rejected for ${doc.clientName}.`
                      );
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1.5 text-[10px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-45"
                  >
                    <Ban className="h-3 w-3" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Transactions + Financial Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 5. Recent Transactions */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#14243B]">
              Recent Transactions
            </h3>
            <span className="text-xs font-medium text-slate-500">
              {filteredTransactions.length} entries
            </span>
          </div>

          <div className="space-y-2.5">
            {filteredTransactions.slice(0, 6).map((tx) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-[#14243B]">
                    {tx.clientName}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {tx.documentRef} • {tx.paymentDate}
                  </div>
                </div>
                <div className="ml-2 shrink-0 text-right">
                  <div className="font-bold text-[#14243B]">
                    {formatINR(tx.amount)}
                  </div>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      tx.paymentStatus === "Verified"
                        ? "bg-emerald-50 text-emerald-700"
                        : tx.paymentStatus === "Partial"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {tx.paymentStatus}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Financial Overview */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#CA8E1F]" />
              <h3 className="text-base font-bold text-[#14243B]">
                Financial Overview
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="font-medium text-emerald-700">
                Paid: {formatINR(metrics.paymentsReceived)}
              </span>
              <span className="font-medium text-rose-600">
                Pending: {formatINR(metrics.outstandingAmount)}
              </span>
            </div>
          </div>

          <ChartContainer config={revenueChartConfig} className="h-48 w-full">
            <BarChart data={MONTHLY_REVENUE_DATA} accessibilityLayer>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                width={46}
              />
              <ChartTooltip
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar
                dataKey="collected"
                fill="var(--color-collected)"
                radius={[6, 6, 0, 0]}
              />
              <Bar
                dataKey="pending"
                fill="var(--color-pending)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>

          {/* Document-wise Revenue Strip */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {documents.slice(0, 4).map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-2.5 text-[11px]"
              >
                <div className="truncate font-semibold text-slate-600">
                  {doc.category}
                </div>
                <div className="mt-0.5 font-bold text-[#14243B]">
                  {formatINR(doc.quotationAmount || 0)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Prepare / Revise Quotation Modal */}
      {quotationDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleQuotationSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#14243B]">
                  Prepare Quotation
                </h3>
                <p className="text-[11px] text-slate-500">
                  {quotationDoc.clientName} • {quotationDoc.caseNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuotationDoc(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Quotation Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={quoteAmount}
                  onChange={(e) => setQuoteAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Quotation Status
                </label>
                <select
                  value={quoteStatus}
                  onChange={(e) =>
                    setQuoteStatus(e.target.value as QuotationStatus)
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  <option value="In Progress">In Progress</option>
                  <option value="Finalized">Finalized</option>
                  <option value="Revised">Revised</option>
                  <option value="Accepted">Accepted</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Fee &amp; Stamp Duty Breakdown Remarks
                </label>
                <textarea
                  rows={3}
                  value={quoteRemarks}
                  onChange={(e) => setQuoteRemarks(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuotationDoc(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Save Quotation
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Record Payment Modal */}
      {isPaymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRecordPaymentSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Record Client Payment
              </h3>
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Client / Document
                </label>
                <select
                  value={payDocId}
                  onChange={(e) => setPayDocId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {documents.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.clientName} — {d.caseNumber} ({d.category})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Amount Received (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={payAmount}
                    onChange={(e) => setPayAmount(e.target.value)}
                    placeholder="7000"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                    <option value="NEFT">NEFT</option>
                    <option value="RTGS">RTGS</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Transaction Reference
                </label>
                <input
                  type="text"
                  required
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  placeholder="e.g., UPI991234560"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Record Payment
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Generated Invoice Preview Modal */}
      {invoiceDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Invoice {invoiceDoc.invoiceNumber}
              </h3>
              <button
                type="button"
                onClick={() => setInvoiceDoc(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Client</span>
                <span className="font-bold text-[#14243B]">
                  {invoiceDoc.clientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Document</span>
                <span className="font-semibold text-[#14243B]">
                  {invoiceDoc.caseNumber} • {invoiceDoc.category}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Quoted Amount</span>
                <span className="font-bold text-[#14243B]">
                  {formatINR(invoiceDoc.quotationAmount || 0)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount Received</span>
                <span className="font-bold text-emerald-700">
                  {formatINR(invoiceDoc.amountReceived || 0)}
                </span>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Print Invoice
              </button>
              <button
                type="button"
                onClick={() => setInvoiceDoc(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
