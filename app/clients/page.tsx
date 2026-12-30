"use client";

import React, { useMemo, useState } from "react";
import {
  UserPlus,
  Search,
  Star,
  LayoutGrid,
  List,
  ChevronDown,
  X,
  Clock,
  CheckCircle2,
  FileText,
  Folder,
  Eye,
  Pencil,
  MoreHorizontal,
  Calendar,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";
import { useMember } from "../context/MemberContext";
import type { CaseRecord } from "../types/crm";

type KpiFilter =
  | "all"
  | "vip"
  | "pending_kyc"
  | "dues"
  | "hold_by_client"
  | "in_progress"
  | "canceled"
  | "completed";
type DateRangeFilter = "all" | "7d" | "30d" | "6m" | "custom";
type SortOption = "name_asc" | "name_desc" | "dues_desc" | "active_desc";

interface ClientProfile {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  accountType: "VIP Retainer" | "Corporate" | "Individual";
  kycStatus: "Verified" | "Pending KYC";
  isVip: boolean;
  activeCount: number;
  closedCount: number;
  dueAmount: number;
  docToBuild?: string;
  holdStatus?: "Hold" | "Hold by Client";
  buildStatus?: string;
  estimatedDuration?: string;
  buildTimeline?: Array<{
    stage: string;
    date: string;
    done: boolean;
    current?: boolean;
    updatedBy?: string;
  }>;
  uploadedDocs?: Array<{
    name: string;
    size: string;
    uploadedAt: string;
  }>;
  primaryCase: CaseRecord;
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatINR(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export default function ClientsPage() {
  const {
    cases: allCases,
    searchQuery,
    setIsAddModalOpen,
    setSelectedCase,
  } = useCRM();
  const { currentEmployee, documents: memberDocuments } = useMember();

  const cases = useMemo(() => {
    if (currentEmployee.isAdmin) return allCases;
    const assignedClientNames = new Set(
      memberDocuments
        .filter((d) => d.assignedToId === currentEmployee.id)
        .map((d) => d.clientName.trim().toLowerCase())
    );
    return allCases.filter(
      (c) =>
        c.assignedCourtMemberId === currentEmployee.id ||
        assignedClientNames.has(c.clientName.trim().toLowerCase())
    );
  }, [allCases, currentEmployee, memberDocuments]);

  const [kpiFilter, setKpiFilter] = useState<KpiFilter>("all");
  const [dateRange, setDateRange] = useState<DateRangeFilter>("all");
  const [customStartDate, setCustomStartDate] = useState("2026-12-01");
  const [customEndDate, setCustomEndDate] = useState("2026-12-19");
  const [clientTab, setClientTab] = useState<"cases" | "documents">("cases");
  const [localSearch, setLocalSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name_asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [vipOverrides, setVipOverrides] = useState<Record<string, boolean>>({});
  const [selectedDocClient, setSelectedDocClient] =
    useState<ClientProfile | null>(null);
  const [docDialogTab, setDocDialogTab] = useState<
    "Info" | "Uploaded Documents" | "Timeline"
  >("Timeline");
  const [docStatusOverrides, setDocStatusOverrides] = useState<
    Record<string, string>
  >({});

  const clientProfiles: ClientProfile[] = useMemo(() => {
    const map = new Map<string, ClientProfile>();

    cases.forEach((c, idx) => {
      const key = c.clientName.trim().toLowerCase();
      const isClosed =
        c.currentStatus.toLowerCase().includes("closed") ||
        c.currentStatus.toLowerCase().includes("disposed");

      const existing = map.get(key);
      if (existing) {
        existing.activeCount += isClosed ? 0 : 1;
        existing.closedCount += isClosed ? 1 : 0;
      } else {
        const accountTypes: Array<"VIP Retainer" | "Corporate" | "Individual"> = [
          "VIP Retainer",
          "Corporate",
          "Individual",
        ];
        const companies = [
          "Verma Infratech",
          "ABC Corp India",
          "Kulkarni Logistics",
          "Individual Client",
        ];
        const dues = [0, 120000, 45000, 35000];
        const defaultVip = idx < 3;
        const isVip =
          vipOverrides[key] !== undefined ? vipOverrides[key] : defaultVip;

        map.set(key, {
          id: c.id,
          name: c.clientName,
          company: companies[idx % companies.length],
          email: c.clientEmail,
          phone: c.clientPhone,
          accountType: accountTypes[idx % accountTypes.length],
          kycStatus: idx === 3 ? "Pending KYC" : "Verified",
          isVip,
          activeCount: isClosed ? 0 : 1,
          closedCount: isClosed ? 1 : idx % 4,
          dueAmount: dues[idx % dues.length],
          primaryCase: c,
        });
      }
    });

    const docBuildClients: ClientProfile[] = [
      {
        id: "doc-build-1",
        name: "Pratik Shinde",
        company: "Needs: Agreement to Sale",
        email: "pratik.shinde@gmail.com",
        phone: "+91 98765 43210",
        accountType: "Individual",
        kycStatus: "Verified",
        isVip: false,
        activeCount: 1,
        closedCount: 0,
        dueAmount: 15000,
        docToBuild: "Agreement to Sale",
        buildStatus: "Draft Preparation",
        estimatedDuration: "5 Days",
        buildTimeline: [
          { stage: "Billing & Token", date: "15 Dec 2026", done: true, updatedBy: "Shilpa Khedkar" },
          { stage: "Quotation Approved", date: "16 Dec 2026", done: true, updatedBy: "Tamanna Rohra" },
          { stage: "Draft Preparation", date: "18 Dec 2026", done: false, current: true, updatedBy: "Manju Shamdasani" },
          { stage: "Client Approval", date: "Est. 21 Dec 2026", done: false },
          { stage: "Completed", date: "Est. 23 Dec 2026", done: false },
        ],
        uploadedDocs: [
          { name: "Aadhaar_Pratik.pdf", size: "1.1 MB", uploadedAt: "15 Dec 2026" },
          { name: "Token_Receipt.pdf", size: "420 KB", uploadedAt: "15 Dec 2026" },
          { name: "Draft_Agreement_v1.docx", size: "890 KB", uploadedAt: "18 Dec 2026" },
        ],
        primaryCase: cases[0],
      },
      {
        id: "doc-build-2",
        name: "Amruta Sawant",
        company: "Needs: Deed of Conveyance",
        email: "amruta.sawant@gmail.com",
        phone: "+91 87654 32109",
        accountType: "Corporate",
        kycStatus: "Verified",
        isVip: true,
        activeCount: 2,
        closedCount: 1,
        dueAmount: 25000,
        docToBuild: "Deed of Conveyance",
        buildStatus: "In Review",
        estimatedDuration: "2 Weeks",
        buildTimeline: [
          { stage: "Billing & Token", date: "08 Dec 2026", done: true, updatedBy: "Shilpa Khedkar" },
          { stage: "Quotation Approved", date: "10 Dec 2026", done: true, updatedBy: "Prashant Gosavi" },
          { stage: "Draft Preparation", date: "14 Dec 2026", done: true, updatedBy: "Payal Nagrani" },
          { stage: "In Review", date: "18 Dec 2026", done: false, current: true, updatedBy: "Vaibhav Wable" },
          { stage: "Completed", date: "Est. 22 Dec 2026", done: false },
        ],
        uploadedDocs: [
          { name: "Original_Sale_Deed.pdf", size: "3.2 MB", uploadedAt: "08 Dec 2026" },
          { name: "Index_II_Copy.pdf", size: "1.4 MB", uploadedAt: "10 Dec 2026" },
          { name: "Conveyance_Draft_v2.pdf", size: "2.1 MB", uploadedAt: "18 Dec 2026" },
        ],
        primaryCase: cases[0],
      },
      {
        id: "doc-build-3",
        name: "Deepak Patil",
        company: "Needs: Development Agreement",
        email: "deepak.patil@gmail.com",
        phone: "+91 97654 32100",
        accountType: "VIP Retainer",
        kycStatus: "Pending KYC",
        isVip: true,
        activeCount: 3,
        closedCount: 0,
        dueAmount: 40000,
        docToBuild: "Development Agreement",
        holdStatus: "Hold by Client",
        buildStatus: "Hold by Client",
        estimatedDuration: "1 Month",
        buildTimeline: [
          { stage: "Billing & Token", date: "12 Dec 2026", done: true, updatedBy: "Shilpa Khedkar" },
          { stage: "Quotation", date: "17 Dec 2026", done: false, current: true, updatedBy: "Pawan Deshmukh" },
          { stage: "Draft Preparation", date: "Est. 26 Dec 2026", done: false },
          { stage: "Client Approval", date: "Est. 05 Jan 2027", done: false },
          { stage: "Completed", date: "Est. 12 Jan 2027", done: false },
        ],
        uploadedDocs: [
          { name: "7_12_Extract.pdf", size: "1.8 MB", uploadedAt: "12 Dec 2026" },
          { name: "Quotation_Sheet.pdf", size: "540 KB", uploadedAt: "17 Dec 2026" },
        ],
        primaryCase: cases[0],
      },
    ];

    docBuildClients.forEach((dc) => {
      const key = dc.name.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, {
          ...dc,
          isVip:
            vipOverrides[key] !== undefined ? vipOverrides[key] : dc.isVip,
        });
      }
    });

    return Array.from(map.values());
  }, [cases, vipOverrides]);

  const totalDues = useMemo(
    () => clientProfiles.reduce((sum, c) => sum + c.dueAmount, 0),
    [clientProfiles]
  );
  const vipCount = useMemo(
    () => clientProfiles.filter((c) => c.isVip).length,
    [clientProfiles]
  );
  const pendingKycCount = useMemo(
    () => clientProfiles.filter((c) => c.kycStatus === "Pending KYC").length,
    [clientProfiles]
  );

  const rangeMultiplier =
    dateRange === "7d" ? 0.4 : dateRange === "30d" ? 0.7 : dateRange === "6m" ? 0.9 : 1;

  const statusStats = useMemo(() => {
    const baseHoldByClient = clientProfiles.filter(
      (c) => c.holdStatus === "Hold by Client"
    ).length;
    const baseInProgress = clientProfiles.filter(
      (c) => !c.holdStatus && c.activeCount > 0
    ).length;
    const baseCanceled = 1;
    const baseCompleted = clientProfiles.filter(
      (c) => c.closedCount > 0
    ).length;

    return {
      holdByClient: Math.max(
        baseHoldByClient > 0 ? 1 : 0,
        Math.round(baseHoldByClient * rangeMultiplier)
      ),
      inProgress: Math.max(1, Math.round(baseInProgress * rangeMultiplier)),
      canceled: dateRange === "7d" ? 0 : baseCanceled,
      completed: Math.max(1, Math.round(baseCompleted * rangeMultiplier)),
    };
  }, [clientProfiles, dateRange, rangeMultiplier]);

  const filteredClients = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    const list = clientProfiles.filter((c) => {
      if (clientTab === "cases" && c.docToBuild) return false;
      if (clientTab === "documents" && !c.docToBuild) return false;
      if (kpiFilter === "vip" && !c.isVip) return false;
      if (kpiFilter === "pending_kyc" && c.kycStatus !== "Pending KYC")
        return false;
      if (kpiFilter === "dues" && c.dueAmount <= 0) return false;
      if (kpiFilter === "hold_by_client" && c.holdStatus !== "Hold by Client")
        return false;
      if (kpiFilter === "in_progress" && (c.holdStatus || c.activeCount === 0))
        return false;
      if (kpiFilter === "completed" && c.closedCount === 0) return false;

      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !c.company.toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name_asc") return a.name.localeCompare(b.name);
      if (sortBy === "name_desc") return b.name.localeCompare(a.name);
      if (sortBy === "dues_desc") return b.dueAmount - a.dueAmount;
      return b.activeCount - a.activeCount;
    });
  }, [clientProfiles, clientTab, kpiFilter, localSearch, searchQuery, sortBy]);

  const toggleVip = (e: React.MouseEvent, client: ClientProfile) => {
    e.stopPropagation();
    const key = client.name.trim().toLowerCase();
    setVipOverrides((prev) => ({
      ...prev,
      [key]: !client.isVip,
    }));
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#14243B]">Clients</h2>
          <p className="text-sm text-slate-500">
            Click any KPI card to filter, star VIP accounts, or open a 360°
            client profile
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#CB8F1F] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
        >
          <UserPlus className="h-4 w-4 text-amber-300" />
          Add New Client
        </button>
      </div>

      {/* 4 Interactive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setKpiFilter("all")}
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "all"
              ? "border-amber-300 ring-1 ring-amber-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">
            Total Clients
          </div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {clientProfiles.length}
          </div>
          <div className="mt-1 text-xs font-medium text-blue-600">
            Show all accounts
          </div>
        </button>

        <button
          type="button"
          onClick={() => setKpiFilter("vip")}
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "vip"
              ? "border-amber-300 ring-1 ring-amber-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">VIP Clients</div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {vipCount}
          </div>
          <div className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-amber-600">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            Priority retainers
          </div>
        </button>

        <button
          type="button"
          onClick={() => setKpiFilter("pending_kyc")}
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "pending_kyc"
              ? "border-amber-300 ring-1 ring-amber-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">Pending KYC</div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {pendingKycCount}
          </div>
          <div className="mt-1 text-xs font-medium text-amber-600">
            Needs verification
          </div>
        </button>

        <button
          type="button"
          onClick={() => setKpiFilter("dues")}
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "dues"
              ? "border-amber-300 ring-1 ring-amber-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">
            Outstanding Dues
          </div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {formatINR(totalDues)}
          </div>
          <div className="mt-1 text-xs font-medium text-rose-600">
            Filter unpaid balances
          </div>
        </button>
      </div>

      {/* Second Row of Stats: Hold by Clients, In Progress, Canceled, Completed */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() =>
            setKpiFilter((prev) =>
              prev === "hold_by_client" ? "all" : "hold_by_client"
            )
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "hold_by_client"
              ? "border-rose-400 ring-1 ring-rose-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">
            Hold by Clients
          </div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {statusStats.holdByClient}
          </div>
          <div className="mt-1 text-xs font-medium text-rose-600">
            Awaiting client response
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setKpiFilter((prev) =>
              prev === "in_progress" ? "all" : "in_progress"
            )
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "in_progress"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">In Progress</div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {statusStats.inProgress}
          </div>
          <div className="mt-1 text-xs font-medium text-[#B47B14]">
            Active matters &amp; drafts
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setKpiFilter((prev) => (prev === "canceled" ? "all" : "canceled"))
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "canceled"
              ? "border-slate-400 ring-1 ring-slate-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">Canceled</div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {statusStats.canceled}
          </div>
          <div className="mt-1 text-xs font-medium text-slate-500">
            Dropped / withdrawn
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setKpiFilter((prev) => (prev === "completed" ? "all" : "completed"))
          }
          className={`rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
            kpiFilter === "completed"
              ? "border-emerald-400 ring-1 ring-emerald-200"
              : "border-slate-200"
          }`}
        >
          <div className="text-xs font-medium text-slate-500">Completed</div>
          <div className="mt-1 text-2xl font-bold text-[#14243B]">
            {statusStats.completed}
          </div>
          <div className="mt-1 text-xs font-medium text-emerald-600">
            Closed &amp; delivered
          </div>
        </button>
      </div>

      {/* Search, Sort & View Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-3 shadow-xs">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1">
          <button
            type="button"
            onClick={() => setClientTab("cases")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              clientTab === "cases"
                ? "bg-[#CA8E1F] text-white shadow-2xs"
                : "text-slate-600 hover:text-[#14243B]"
            }`}
          >
            Cases ({clientProfiles.filter((c) => !c.docToBuild).length})
          </button>
          <button
            type="button"
            onClick={() => setClientTab("documents")}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              clientTab === "documents"
                ? "bg-[#CA8E1F] text-white shadow-2xs"
                : "text-slate-600 hover:text-[#14243B]"
            }`}
          >
            Documents ({clientProfiles.filter((c) => !!c.docToBuild).length})
          </button>
        </div>

        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search by name, company, or email..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-[#14243B] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeFilter)}
              className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50"
            >
              <option value="all">Date: All Time</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="6m">Last 6 Months</option>
              <option value="custom">Custom Range</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          {dateRange === "custom" && (
            <div className="flex items-center gap-1.5">
              <input
                type="date"
                value={customStartDate}
                onChange={(e) => setCustomStartDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#CA8E1F]"
              />
              <span className="text-xs text-slate-400">to</span>
              <input
                type="date"
                value={customEndDate}
                onChange={(e) => setCustomEndDate(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 outline-none focus:border-[#CA8E1F]"
              />
            </div>
          )}

          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none rounded-xl border border-slate-200 bg-white/65 backdrop-blur-2xl py-2 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50"
            >
              <option value="name_asc">Sort: Name (A-Z)</option>
              <option value="name_desc">Sort: Name (Z-A)</option>
              <option value="dues_desc">Sort: Highest Dues</option>
              <option value="active_desc">Sort: Most Active</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "grid"
                  ? "bg-[#14243B] text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`rounded-lg p-1.5 transition ${
                viewMode === "list"
                  ? "bg-[#14243B] text-white"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              title="List view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Clients Grid / List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredClients.map((client) => {
            const progress = client.docToBuild
              ? 65
              : Math.min(95, 45 + client.activeCount * 15);
            const statusLabel =
              client.holdStatus ||
              client.buildStatus ||
              (client.kycStatus === "Pending KYC" ? "Pending KYC" : "Active");
            return (
              <div
                key={client.id}
                onClick={() => {
                  if (client.docToBuild) {
                    setSelectedDocClient(client);
                  } else {
                    setSelectedCase(client.primaryCase);
                  }
                }}
                className="cursor-pointer rounded-2xl border border-[#E8DFCE] bg-[#FAF7F0]/80 backdrop-blur-2xl p-5 shadow-xs transition hover:border-[#CA8E1F] hover:shadow-md"
              >
                {/* Top Row: Status Pill + Action Icons */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        client.holdStatus === "Hold by Client"
                          ? "bg-rose-100 text-rose-700"
                          : client.holdStatus === "Hold"
                          ? "bg-orange-100 text-orange-700"
                          : "bg-amber-100/90 text-[#B47B14]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          client.holdStatus === "Hold by Client"
                            ? "bg-rose-500"
                            : client.holdStatus === "Hold"
                            ? "bg-orange-500"
                            : "bg-[#CA8E1F]"
                        }`}
                      />
                      {statusLabel}
                    </span>
                    {client.docToBuild && (
                      <span className="rounded-full bg-white/80 border border-[#E8DFCE] px-2.5 py-0.5 text-[11px] font-semibold text-[#B47B14]">
                        {client.docToBuild}
                      </span>
                    )}
                  </div>

                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => toggleVip(e, client)}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 hover:border-[#CA8E1F]"
                      title={client.isVip ? "Remove VIP" : "Mark as VIP"}
                    >
                      <Star
                        className={`h-3.5 w-3.5 ${
                          client.isVip
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-400"
                        }`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (client.docToBuild) {
                          setSelectedDocClient(client);
                        } else {
                          setSelectedCase(client.primaryCase);
                        }
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 hover:border-[#CA8E1F] hover:text-[#14243B]"
                      title="View"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 hover:border-[#CA8E1F] hover:text-[#14243B]"
                      title="Edit"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 hover:border-[#CA8E1F] hover:text-[#14243B]"
                      title="More"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Main Content Row */}
                <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Avatar + Client Info */}
                  <div className="flex flex-1 items-center gap-4 min-w-0">
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                        client.name
                      )}&background=14243B&color=FAF7F0&bold=true&size=128`}
                      alt={client.name}
                      className="h-16 w-16 shrink-0 rounded-2xl border border-[#E8DFCE] object-cover shadow-2xs"
                    />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-[#14243B]">
                        {client.name}
                      </h3>
                      <p className="mt-0.5 truncate text-xs text-slate-600">
                        {client.company}
                      </p>
                      <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                        {client.accountType} • Due: {formatINR(client.dueAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Right: Next Hearing / Est. + Progress Bar */}
                  <div className="sm:w-56 sm:border-l sm:border-[#E8DFCE] sm:pl-4 space-y-2.5">
                    <div>
                      <div className="flex items-center gap-1 text-[11px] text-slate-500">
                        <Calendar className="h-3 w-3 text-[#B47B14]" />
                        <span>
                          {client.docToBuild ? "Est. Completion" : "Next Hearing"}
                        </span>
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-blue-700">
                        {client.estimatedDuration ?? "Dec 20, 2026 • 11:30 AM"}
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex items-center justify-between text-[11px] font-medium text-slate-500">
                        <span>
                          {client.docToBuild ? "Doc Progress" : "Case Progress"}
                        </span>
                        <span className="font-bold text-[#14243B]">
                          {progress}%
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Account Type</th>
                <th className="px-5 py-3.5">KYC Status</th>
                <th className="px-5 py-3.5 text-center">Active</th>
                <th className="px-5 py-3.5 text-center">Closed</th>
                <th className="px-5 py-3.5 text-right">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.map((client) => (
                <tr
                  key={client.id}
                  onClick={() => setSelectedCase(client.primaryCase)}
                  className="cursor-pointer hover:bg-slate-50"
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#14243B] text-xs font-bold text-amber-300">
                        {getInitials(client.name)}
                      </div>
                      <div>
                        <div className="font-semibold text-[#14243B]">
                          {client.name}
                        </div>
                        <div className="text-xs text-slate-500">
                          {client.company}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-700">
                    {client.accountType}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        client.kycStatus === "Verified"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {client.kycStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-center font-semibold text-[#14243B]">
                    {client.activeCount}
                  </td>
                  <td className="px-5 py-3.5 text-center font-semibold text-emerald-600">
                    {client.closedCount}
                  </td>
                  <td
                    className={`px-5 py-3.5 text-right font-semibold ${
                      client.dueAmount > 0 ? "text-rose-600" : "text-slate-400"
                    }`}
                  >
                    {formatINR(client.dueAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {filteredClients.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl py-12 text-center text-sm text-slate-500">
          No clients match the current filter.
        </div>
      )}

      {/* Document Build Details Dialog */}
      {selectedDocClient && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setSelectedDocClient(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAF7F0] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-sm font-bold text-white">
                  {getInitials(selectedDocClient.name)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#14243B]">
                    {selectedDocClient.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedDocClient.phone} • {selectedDocClient.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDocClient(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Tabs: Info | Uploaded Documents | Timeline */}
            <div className="flex border-b border-slate-200 bg-slate-50/70 px-6 text-xs font-semibold">
              {(["Info", "Uploaded Documents", "Timeline"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setDocDialogTab(tab)}
                    className={`mr-5 border-b-2 py-3 transition ${
                      docDialogTab === tab
                        ? "border-[#CA8E1F] text-[#14243B]"
                        : "border-transparent text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <div className="space-y-4 p-6">
              {docDialogTab === "Info" && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <span className="text-slate-400 block">Document to Build</span>
                    <span className="mt-0.5 inline-flex items-center gap-1 font-bold text-[#14243B]">
                      <FileText className="h-3.5 w-3.5 text-[#B47B14]" />
                      {selectedDocClient.docToBuild}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <span className="text-slate-400 block">Current Status</span>
                    <select
                      value={
                        docStatusOverrides[selectedDocClient.id] ??
                        selectedDocClient.buildStatus ??
                        "Draft Preparation"
                      }
                      onChange={(e) =>
                        setDocStatusOverrides((prev) => ({
                          ...prev,
                          [selectedDocClient.id]: e.target.value,
                        }))
                      }
                      className="mt-1 w-full rounded-lg border border-[#D99B26]/40 bg-[#FAF7F0] px-2.5 py-1 text-xs font-bold text-[#B47B14] outline-none focus:border-[#CA8E1F]"
                    >
                      <option value="Billing">Billing</option>
                      <option value="Quotation">Quotation</option>
                      <option value="Draft Preparation">Draft Preparation</option>
                      <option value="Approval">Approval</option>
                      <option value="In Review">In Review</option>
                      <option value="Completed">Completed</option>
                      <option value="Hold">Hold</option>
                      <option value="Hold by Client">Hold by Client</option>
                    </select>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <span className="text-slate-400 block">Est. Completion</span>
                    <span className="mt-0.5 inline-flex items-center gap-1 font-bold text-[#14243B]">
                      <Clock className="h-3.5 w-3.5 text-[#B47B14]" />
                      {selectedDocClient.estimatedDuration}
                    </span>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                    <span className="text-slate-400 block">Account &amp; KYC</span>
                    <span className="mt-0.5 font-bold text-[#14243B]">
                      {selectedDocClient.accountType} •{" "}
                      {selectedDocClient.kycStatus}
                    </span>
                  </div>
                </div>
              )}

              {docDialogTab === "Uploaded Documents" && (
                <div className="space-y-2.5">
                  {selectedDocClient.uploadedDocs?.map((doc) => (
                    <div
                      key={doc.name}
                      className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4 text-[#B47B14]" />
                        <div>
                          <div className="font-bold text-[#14243B]">
                            {doc.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {doc.size} • Uploaded {doc.uploadedAt}
                          </div>
                        </div>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        Uploaded
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {docDialogTab === "Timeline" && (
                <div>
                  <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Document Build Timeline
                  </h4>
                  <div className="space-y-3">
                    {selectedDocClient.buildTimeline?.map((step, idx) => (
                      <div key={step.stage} className="flex items-start gap-3">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                              step.done
                                ? "bg-emerald-500 text-white"
                                : step.current
                                ? "bg-[#CA8E1F] text-white ring-4 ring-[#CA8E1F]/20"
                                : "bg-slate-200 text-slate-500"
                            }`}
                          >
                            {step.done ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              idx + 1
                            )}
                          </div>
                          {idx <
                            (selectedDocClient.buildTimeline?.length ?? 0) -
                              1 && <div className="h-6 w-0.5 bg-slate-200" />}
                        </div>
                        <div className="flex flex-1 items-start justify-between pt-0.5 text-xs">
                          <div>
                            <div
                              className={`font-semibold ${
                                step.current
                                  ? "text-[#B47B14]"
                                  : step.done
                                  ? "text-[#14243B]"
                                  : "text-slate-400"
                              }`}
                            >
                              {step.stage}
                            </div>
                            {step.updatedBy && (
                              <div className="text-[11px] text-slate-500">
                                Updated by:{" "}
                                <span className="font-semibold text-[#14243B]">
                                  {step.updatedBy}
                                </span>
                              </div>
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            {step.date}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
