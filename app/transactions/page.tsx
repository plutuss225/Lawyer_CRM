"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeftRight,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Filter,
  Maximize2,
  MinusCircle,
  MoreHorizontal,
  Plus,
  Printer,
  Scale,
  Search,
  Wallet,
  X,
} from "lucide-react";

type TransactionType = "Income" | "Expense";
type TransactionStatus = "Completed" | "Pending";
type TransactionTab = "All" | "Income" | "Expenses" | "Pending";

interface TransactionRecord {
  id: string;
  date: string;
  time: string;
  description: string;
  clientName: string;
  caseCode: string;
  type: TransactionType;
  amount: number;
  status: TransactionStatus;
  paymentMethod: string;
  transactionId: string;
  remarks: string;
  period: "This Month" | "Last Month";
}

const INITIAL_TRANSACTIONS: TransactionRecord[] = [
  {
    id: "tx-1",
    date: "15 Dec 2026",
    time: "10:24 AM",
    description: "Legal Consultation Fee",
    clientName: "Rahul Sharma",
    caseCode: "CS-2026-1189",
    type: "Income",
    amount: 5000,
    status: "Completed",
    paymentMethod: "UPI (Google Pay)",
    transactionId: "UPI1234567890",
    remarks: "Legal Consultation",
    period: "This Month",
  },
  {
    id: "tx-2",
    date: "14 Dec 2026",
    time: "04:12 PM",
    description: "Documentation Charges",
    clientName: "Priya Mehta",
    caseCode: "CR-2026-1045",
    type: "Expense",
    amount: 2000,
    status: "Completed",
    paymentMethod: "Bank Transfer (NEFT)",
    transactionId: "NEFT998120341",
    remarks: "Stamp Paper & Notarization",
    period: "This Month",
  },
  {
    id: "tx-3",
    date: "12 Dec 2026",
    time: "11:30 AM",
    description: "Registration Fees",
    clientName: "Amit Patel",
    caseCode: "PA-2026-0987",
    type: "Expense",
    amount: 15000,
    status: "Pending",
    paymentMethod: "Corporate Card",
    transactionId: "TXN884512093",
    remarks: "Sub-Registrar Filing Fee",
    period: "This Month",
  },
  {
    id: "tx-4",
    date: "10 Dec 2026",
    time: "09:18 AM",
    description: "Advance Payment",
    clientName: "Vikram Singh",
    caseCode: "CS-2026-1032",
    type: "Income",
    amount: 25000,
    status: "Completed",
    paymentMethod: "RTGS / Bank Transfer",
    transactionId: "RTGS456712389",
    remarks: "Retainer Advance Tranche 1",
    period: "This Month",
  },
  {
    id: "tx-5",
    date: "08 Dec 2026",
    time: "03:45 PM",
    description: "Court Filing Charges",
    clientName: "Neha Gupta",
    caseCode: "CR-2026-0976",
    type: "Expense",
    amount: 3500,
    status: "Completed",
    paymentMethod: "UPI (PhonePe)",
    transactionId: "UPI7712349012",
    remarks: "High Court Petition Fee",
    period: "This Month",
  },
  {
    id: "tx-6",
    date: "28 Nov 2026",
    time: "01:15 PM",
    description: "Retainer Monthly Fee",
    clientName: "ABC Enterprises Pvt. Ltd.",
    caseCode: "CS-2025-0412",
    type: "Income",
    amount: 45000,
    status: "Completed",
    paymentMethod: "NEFT",
    transactionId: "NEFT661209348",
    remarks: "Corporate Retainer Nov 2026",
    period: "Last Month",
  },
  {
    id: "tx-7",
    date: "24 Nov 2026",
    time: "05:05 PM",
    description: "Bail Appearance Fee",
    clientName: "Ramesh Chandra",
    caseCode: "CRL.A-2025-1189",
    type: "Income",
    amount: 30000,
    status: "Pending",
    paymentMethod: "Cheque",
    transactionId: "CHQ004512",
    remarks: "Hearing Appearance Balance",
    period: "Last Month",
  },
];

const ITEMS_PER_PAGE = 5;

function formatINR(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] =
    useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [activeTab, setActiveTab] = useState<TransactionTab>("All");
  const [periodFilter, setPeriodFilter] = useState<
    "This Month" | "Last Month" | "All Time"
  >("This Month");
  const [methodFilter, setMethodFilter] = useState<string>("All");
  const [showMethodMenu, setShowMethodMenu] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedTxId, setSelectedTxId] = useState<string>(
    INITIAL_TRANSACTIONS[0].id
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!openMenuId && !showMethodMenu) return;
    const handleOutsideClick = () => {
      setOpenMenuId(null);
      setShowMethodMenu(false);
    };
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, [openMenuId, showMethodMenu]);

  // Record Transaction Form State
  const [formDescription, setFormDescription] = useState("");
  const [formClient, setFormClient] = useState("");
  const [formCaseCode, setFormCaseCode] = useState("CS-2026-1201");
  const [formType, setFormType] = useState<TransactionType>("Income");
  const [formAmount, setFormAmount] = useState("");
  const [formMethod, setFormMethod] = useState("UPI (Google Pay)");
  const [formStatus, setFormStatus] = useState<TransactionStatus>("Completed");
  const [formRemarks, setFormRemarks] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Base KPI totals (reflecting seeded baseline + any newly recorded transactions)
  const totals = useMemo(() => {
    const addedIncome = transactions
      .filter((t) => !INITIAL_TRANSACTIONS.some((init) => init.id === t.id))
      .filter((t) => t.type === "Income")
      .reduce((sum, t) => sum + t.amount, 0);

    const addedExpense = transactions
      .filter((t) => !INITIAL_TRANSACTIONS.some((init) => init.id === t.id))
      .filter((t) => t.type === "Expense")
      .reduce((sum, t) => sum + t.amount, 0);

    const totalIncome = 248760 + addedIncome;
    const totalExpenses = 98300 + addedExpense;
    const netBalance = totalIncome - totalExpenses;
    const pendingCount = transactions.filter(
      (t) => t.status === "Pending"
    ).length;

    return {
      totalIncome,
      totalExpenses,
      netBalance,
      pendingCount,
      incomeCount: transactions.filter((t) => t.type === "Income").length,
      expenseCount: transactions.filter((t) => t.type === "Expense").length,
    };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesTab =
        activeTab === "All" ||
        (activeTab === "Income" && t.type === "Income") ||
        (activeTab === "Expenses" && t.type === "Expense") ||
        (activeTab === "Pending" && t.status === "Pending");

      const matchesPeriod =
        periodFilter === "All Time" || t.period === periodFilter;

      const matchesMethod =
        methodFilter === "All" ||
        t.paymentMethod.toLowerCase().includes(methodFilter.toLowerCase());

      const matchesSearch =
        !q ||
        t.description.toLowerCase().includes(q) ||
        t.clientName.toLowerCase().includes(q) ||
        t.caseCode.toLowerCase().includes(q) ||
        t.transactionId.toLowerCase().includes(q);

      return matchesTab && matchesPeriod && matchesMethod && matchesSearch;
    });
  }, [transactions, activeTab, periodFilter, methodFilter, searchTerm]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredTransactions.length / ITEMS_PER_PAGE)
  );
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredTransactions.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredTransactions, currentPage]);

  const selectedTx = useMemo(() => {
    return (
      transactions.find((t) => t.id === selectedTxId) ??
      filteredTransactions[0] ??
      transactions[0]
    );
  }, [transactions, filteredTransactions, selectedTxId]);

  const allOnPageSelected =
    paginatedTransactions.length > 0 &&
    paginatedTransactions.every((t) => selectedIds.includes(t.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !paginatedTransactions.some((t) => t.id === id))
      );
    } else {
      const ids = paginatedTransactions.map((t) => t.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleStatus = (id: string, nextStatus: TransactionStatus) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextStatus } : t))
    );
    setOpenMenuId(null);
    showToast(`Transaction marked as ${nextStatus}.`);
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(formAmount);
    if (!formDescription.trim() || !formClient.trim() || !numericAmount) return;

    const newTx: TransactionRecord = {
      id: `tx-${Date.now()}`,
      date: "19 Dec 2026",
      time: "Just now",
      description: formDescription.trim(),
      clientName: formClient.trim(),
      caseCode: formCaseCode.trim() || "CS-2026-1201",
      type: formType,
      amount: numericAmount,
      status: formStatus,
      paymentMethod: formMethod,
      transactionId: `TXN${Math.floor(100000000 + Math.random() * 900000000)}`,
      remarks: formRemarks.trim() || formDescription.trim(),
      period: "This Month",
    };

    setTransactions((prev) => [newTx, ...prev]);
    setSelectedTxId(newTx.id);
    setIsRecordModalOpen(false);
    setFormDescription("");
    setFormClient("");
    setFormAmount("");
    setFormRemarks("");
    setCurrentPage(1);
    showToast("Transaction recorded successfully.");
  };

  const handleDownloadReport = () => {
    const header = [
      "Date",
      "Time",
      "Description",
      "Client",
      "Case Code",
      "Type",
      "Amount",
      "Status",
      "Payment Method",
      "Transaction ID",
    ];
    const rows = filteredTransactions.map((t) => [
      t.date,
      t.time,
      `"${t.description}"`,
      `"${t.clientName}"`,
      t.caseCode,
      t.type,
      t.amount,
      t.status,
      `"${t.paymentMethod}"`,
      t.transactionId,
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "transactions-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Transactions report downloaded.");
  };

  const tabs: Array<{ id: TransactionTab; label: string }> = [
    { id: "All", label: `All Transactions (${transactions.length})` },
    { id: "Income", label: `Income (${totals.incomeCount})` },
    { id: "Expenses", label: `Expenses (${totals.expenseCount})` },
    { id: "Pending", label: `Pending (${totals.pendingCount})` },
  ];

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Top Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E5A32E] to-[#C88212] text-white shadow-sm">
            <ArrowLeftRight className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Transactions
            </h1>
            <p className="text-sm text-slate-500">
              Track and manage all financial transactions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Two primary tabs: Income & Expense */}
          <div className="inline-flex rounded-full border border-slate-200/90 bg-white/85 p-1 shadow-2xs backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                setActiveTab(activeTab === "Income" ? "All" : "Income");
                setFormType("Income");
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === "Income"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              <Scale className="h-3.5 w-3.5" />
              Income ({totals.incomeCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab(activeTab === "Expenses" ? "All" : "Expenses");
                setFormType("Expense");
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === "Expenses"
                  ? "bg-rose-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              <MinusCircle className="h-3.5 w-3.5" />
              Expense ({totals.expenseCount})
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (activeTab === "Expenses") {
                setFormType("Expense");
              } else if (activeTab === "Income") {
                setFormType("Income");
              }
              setIsRecordModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D9911A] to-[#C27B0E] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
          >
            <Plus className="h-4 w-4" />
            Record Transaction
          </button>
          <button
            type="button"
            onClick={handleDownloadReport}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/85 px-5 py-2.5 text-xs font-semibold text-[#14243B] shadow-2xs backdrop-blur-xl transition hover:bg-white"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            Download Report
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("Income")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-blue-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Wallet className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl font-bold leading-tight text-[#14243B]">
                  {formatINR(totals.totalIncome)}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Total Income
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600">
              ↑ 12%
            </span>
          </div>
          <div className="mt-2.5 h-1 w-full rounded-full bg-gradient-to-r from-blue-100 via-blue-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Expenses")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-amber-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl font-bold leading-tight text-[#14243B]">
                  {formatINR(totals.totalExpenses)}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Total Expenses
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-amber-600">↑ 8%</span>
          </div>
          <div className="mt-2.5 h-1 w-full rounded-full bg-gradient-to-r from-amber-100 via-amber-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("All")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-emerald-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl font-bold leading-tight text-[#14243B]">
                  {formatINR(totals.netBalance)}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Net Balance
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600">
              ↑ 15%
            </span>
          </div>
          <div className="mt-2.5 h-1 w-full rounded-full bg-gradient-to-r from-emerald-100 via-emerald-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("Pending");
            setPeriodFilter("All Time");
          }}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-purple-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xl font-bold leading-tight text-[#14243B]">
                  {totals.pendingCount}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Pending Payments
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-[#14243B]" />
          </div>
          <div className="mt-2.5 h-1 w-full rounded-full bg-gradient-to-r from-purple-100 via-purple-200/70 to-transparent" />
        </button>
      </div>

      {/* Filter Pills, Period Selector & Search Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setCurrentPage(1);
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-[#14243B] text-white shadow-xs"
                    : "border border-slate-200/80 bg-white/80 text-slate-700 backdrop-blur-xl hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              setPeriodFilter((prev) =>
                prev === "This Month"
                  ? "Last Month"
                  : prev === "Last Month"
                    ? "All Time"
                    : "This Month"
              );
              setCurrentPage(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-[#14243B] backdrop-blur-xl hover:bg-white"
          >
            {periodFilter}
            <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs shadow-2xs backdrop-blur-xl sm:w-60">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search transactions..."
              className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowMethodMenu((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/85 px-3 py-2 text-xs font-medium text-[#14243B] shadow-2xs backdrop-blur-xl hover:bg-white"
              title="Filter by payment method"
            >
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {showMethodMenu && (
              <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                {["All", "UPI", "NEFT", "RTGS", "Card", "Cheque"].map(
                  (method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => {
                        setMethodFilter(method);
                        setShowMethodMenu(false);
                        setCurrentPage(1);
                      }}
                      className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium ${
                        methodFilter === method
                          ? "bg-amber-50 text-amber-800"
                          : "text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {method === "All" ? "All Methods" : method}
                    </button>
                  )
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Split View: Transactions Table (Left) + Transaction Details (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Transactions Table */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 shadow-xs backdrop-blur-2xl lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-50/50 text-[11px] font-semibold text-slate-500">
                <tr>
                  <th className="w-10 px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAll}
                      className="h-3.5 w-3.5 rounded border-slate-300 accent-[#14243B]"
                    />
                  </th>
                  <th className="px-3 py-3.5">Date</th>
                  <th className="px-3 py-3.5">Description</th>
                  <th className="px-3 py-3.5">Client / Case</th>
                  <th className="px-3 py-3.5">Type</th>
                  <th className="px-3 py-3.5">Amount</th>
                  <th className="px-3 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedTransactions.map((tx) => {
                  const isSelected = selectedTx?.id === tx.id;
                  return (
                    <tr
                      key={tx.id}
                      onClick={() => {
                        setSelectedTxId(tx.id);
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth < 1024
                        ) {
                          setIsMobileDetailOpen(true);
                        }
                      }}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "bg-amber-50/50"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td
                        className="px-4 py-3.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(tx.id)}
                          onChange={() => toggleRow(tx.id)}
                          className="h-3.5 w-3.5 rounded border-slate-300 accent-[#14243B]"
                        />
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <div className="font-semibold text-[#14243B]">
                          {tx.date}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {tx.time}
                        </div>
                      </td>
                      <td className="px-3 py-3.5 font-semibold text-[#14243B]">
                        {tx.description}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <div className="font-medium text-slate-700">
                          {tx.clientName}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          ({tx.caseCode})
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        {tx.type === "Income" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <Scale className="h-3 w-3" />
                            Income
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
                            <MinusCircle className="h-3 w-3" />
                            Expense
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5 font-bold text-[#14243B]">
                        {formatINR(tx.amount)}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        {tx.status === "Completed" ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                            <Clock className="h-3 w-3" />
                            Pending
                          </span>
                        )}
                      </td>
                      <td
                        className="relative whitespace-nowrap px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setOpenMenuId((prev) =>
                              prev === tx.id ? null : tx.id
                            )
                          }
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#14243B]"
                        >
                          <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {openMenuId === tx.id && (
                          <div className="absolute right-4 z-20 mt-1 w-36 rounded-xl border border-slate-200 bg-white p-1 text-left shadow-lg">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTxId(tx.id);
                                setIsReceiptModalOpen(true);
                                setOpenMenuId(null);
                              }}
                              className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-[#14243B] hover:bg-slate-50"
                            >
                              View Receipt
                            </button>
                            {tx.status === "Pending" ? (
                              <button
                                type="button"
                                onClick={() => toggleStatus(tx.id, "Completed")}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                              >
                                Mark Completed
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => toggleStatus(tx.id, "Pending")}
                                className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-amber-700 hover:bg-amber-50"
                              >
                                Mark Pending
                              </button>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}

                {paginatedTransactions.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="px-6 py-10 text-center text-xs text-slate-500"
                    >
                      No transactions match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing{" "}
              {filteredTransactions.length === 0
                ? 0
                : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              –
              {Math.min(
                currentPage * ITEMS_PER_PAGE,
                filteredTransactions.length
              )}{" "}
              of {filteredTransactions.length} transactions
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition ${
                      currentPage === page
                        ? "bg-[#D9911A] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Transaction Details Panel (Desktop Only) */}
        <div className="hidden lg:flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-xs backdrop-blur-2xl lg:col-span-4">
          {selectedTx ? (
            <div>
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                <h2 className="text-sm font-bold text-[#14243B]">
                  Transaction Details
                </h2>
                <button
                  type="button"
                  onClick={() => setIsReceiptModalOpen(true)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-[#14243B]"
                  title="Expand receipt"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>
              </div>

              {/* Status Banner */}
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  selectedTx.status === "Completed"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {selectedTx.status === "Completed" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    {selectedTx.type === "Income"
                      ? "Payment Received"
                      : "Expense Settled"}
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 shrink-0 text-amber-600" />
                    Payment Pending
                  </>
                )}
              </div>

              {/* Summary Info */}
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-[#D9911A]">
                  <Scale className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#14243B]">
                    {selectedTx.description}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {selectedTx.clientName} • {selectedTx.caseCode}
                  </div>
                </div>
              </div>

              {/* Amount & Timestamp */}
              <div className="mt-4 border-b border-slate-100 pb-4">
                <div className="text-2xl font-bold text-[#14243B]">
                  {formatINR(selectedTx.amount)}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {selectedTx.date}, {selectedTx.time}
                  </span>
                </div>
              </div>

              {/* Key-Value Metadata */}
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                    Payment Method
                  </span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Remarks</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.remarks}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="py-10 text-center text-xs text-slate-400">
              Select a transaction to view details.
            </p>
          )}

          <button
            type="button"
            disabled={!selectedTx}
            onClick={() => setIsReceiptModalOpen(true)}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:bg-slate-50 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-600" />
            View Receipt
          </button>
        </div>
      </div>

      {/* Mobile-Only Transaction Details Popup */}
      {isMobileDetailOpen &&
        selectedTx &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="lg:hidden fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
            onClick={() => setIsMobileDetailOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md max-h-[88vh] overflow-y-auto rounded-3xl border border-[#E8DFCE] bg-[#FAF7F0]/95 backdrop-blur-2xl p-5 shadow-2xl animate-reveal"
            >
              <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
                <h2 className="text-sm font-bold text-[#14243B]">
                  Transaction Details
                </h2>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileDetailOpen(false);
                      setIsReceiptModalOpen(true);
                    }}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-[#14243B]"
                    title="Expand receipt"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsMobileDetailOpen(false)}
                    aria-label="Close transaction details"
                    className="rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 hover:bg-white hover:text-[#14243B]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Status Banner */}
              <div
                className={`mt-4 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  selectedTx.status === "Completed"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
                }`}
              >
                {selectedTx.status === "Completed" ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                    {selectedTx.type === "Income"
                      ? "Payment Received"
                      : "Expense Settled"}
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4 shrink-0 text-amber-600" />
                    Payment Pending
                  </>
                )}
              </div>

              {/* Summary Info */}
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-[#D9911A]">
                  <Scale className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#14243B]">
                    {selectedTx.description}
                  </div>
                  <div className="truncate text-xs text-slate-500">
                    {selectedTx.clientName} • {selectedTx.caseCode}
                  </div>
                </div>
              </div>

              {/* Amount & Timestamp */}
              <div className="mt-4 border-b border-slate-100 pb-4">
                <div className="text-2xl font-bold text-[#14243B]">
                  {formatINR(selectedTx.amount)}
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  <span>
                    {selectedTx.date}, {selectedTx.time}
                  </span>
                </div>
              </div>

              {/* Key-Value Metadata */}
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                    Payment Method
                  </span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.paymentMethod}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Transaction ID</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Remarks</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.remarks}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsMobileDetailOpen(false);
                  setIsReceiptModalOpen(true);
                }}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5 text-slate-600" />
                View Receipt
              </button>
            </div>
          </div>,
          document.body
        )}

      {/* Record Transaction Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRecordSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Record Transaction
              </h3>
              <button
                type="button"
                onClick={() => setIsRecordModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Description
                </label>
                <input
                  type="text"
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="e.g., Legal Consultation Fee"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formClient}
                    onChange={(e) => setFormClient(e.target.value)}
                    placeholder="e.g., Rahul Sharma"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Case Code
                  </label>
                  <input
                    type="text"
                    value={formCaseCode}
                    onChange={(e) => setFormCaseCode(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Type
                  </label>
                  <select
                    value={formType}
                    onChange={(e) =>
                      setFormType(e.target.value as TransactionType)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  >
                    <option value="Income">Income</option>
                    <option value="Expense">Expense</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    placeholder="5000"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  >
                    <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                    <option value="Bank Transfer (NEFT)">
                      Bank Transfer (NEFT)
                    </option>
                    <option value="RTGS / Bank Transfer">
                      RTGS / Bank Transfer
                    </option>
                    <option value="Corporate Card">Corporate Card</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={formStatus}
                    onChange={(e) =>
                      setFormStatus(e.target.value as TransactionStatus)
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                  >
                    <option value="Completed">Completed</option>
                    <option value="Pending">Pending</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Remarks
                </label>
                <input
                  type="text"
                  value={formRemarks}
                  onChange={(e) => setFormRemarks(e.target.value)}
                  placeholder="Optional notes..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRecordModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#D9911A] px-5 py-2 text-xs font-semibold text-white"
              >
                Save Transaction
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Receipt Modal */}
      {isReceiptModalOpen && selectedTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Payment Receipt
              </h3>
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="text-sm font-bold text-[#14243B]">
                    LegalDesk CRM
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Official Transaction Receipt
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  {selectedTx.status}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Receipt / Txn ID</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date &amp; Time</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.date}, {selectedTx.time}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Client / Case</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.clientName} ({selectedTx.caseCode})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Description</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.description}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Method</span>
                  <span className="font-semibold text-[#14243B]">
                    {selectedTx.paymentMethod}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-[#14243B]">
                  <span>Total Amount</span>
                  <span>{formatINR(selectedTx.amount)}</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9911A] px-5 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Receipt
              </button>
              <button
                type="button"
                onClick={() => setIsReceiptModalOpen(false)}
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
