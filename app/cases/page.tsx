"use client";

import React, { useMemo, useState } from "react";
import {
  Briefcase,
  Scale,
  Clock,
  CheckCircle2,
  Calendar,
  Search,
  Filter,
  ChevronDown,
  LayoutGrid,
  List,
  Eye,
  Pencil,
  Download,
  MoreHorizontal,
  User,
  Lightbulb,
  Gavel,
  Plus,
  Home,
  Hourglass,
  X,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";
import { useMember } from "../context/MemberContext";
import type { CaseRecord, CaseStatus } from "../types/crm";

type CaseTab = "All" | "Active" | "Closed" | "Pending" | "Hearing" | "Others";

function getStatusPill(status: CaseStatus) {
  switch (status) {
    case "Active":
      return {
        bg: "bg-amber-50 border-amber-200 text-amber-800",
        dot: "bg-amber-500",
        bar: "bg-gradient-to-r from-amber-500 to-amber-400",
        progress: 75,
        label: "Active",
      };
    case "Hearing Scheduled":
      return {
        bg: "bg-blue-50 border-blue-200 text-blue-700",
        dot: "bg-blue-500",
        bar: "bg-gradient-to-r from-blue-600 to-blue-400",
        progress: 60,
        label: "Hearing Scheduled",
      };
    case "Closed":
      return {
        bg: "bg-emerald-50 border-emerald-200 text-emerald-700",
        dot: "bg-emerald-500",
        bar: "bg-gradient-to-r from-emerald-600 to-emerald-400",
        progress: 100,
        label: "Closed",
      };
    case "Pending Filing":
      return {
        bg: "bg-orange-50 border-orange-200 text-orange-700",
        dot: "bg-orange-500",
        bar: "bg-gradient-to-r from-orange-500 to-amber-400",
        progress: 50,
        label: "Pending",
      };
    default:
      return {
        bg: "bg-purple-50 border-purple-200 text-purple-700",
        dot: "bg-purple-500",
        bar: "bg-gradient-to-r from-purple-600 to-purple-400",
        progress: 85,
        label: status,
      };
  }
}

function CaseFolderGraphic({ caseRecord }: { caseRecord: CaseRecord }) {
  const renderInnerIcon = () => {
    if (caseRecord.currentStatus === "Closed") {
      return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
    }
    if (caseRecord.currentStatus === "Pending Filing") {
      return <Hourglass className="h-5 w-5 text-amber-700" />;
    }
    if (caseRecord.caseType === "Criminal") {
      return <Gavel className="h-5 w-5 text-amber-800" />;
    }
    if (caseRecord.caseType === "Property") {
      return <Home className="h-5 w-5 text-[#14243B]" />;
    }
    return <Scale className="h-5 w-5 text-[#14243B]" />;
  };

  return (
    <div className="relative flex h-16 w-18 shrink-0 items-center justify-center">
      <div className="absolute top-0.5 left-0 h-4 w-8 rounded-t-md bg-[#E0B76A]" />
      <div className="relative mt-2 flex h-12 w-18 items-center justify-center rounded-xl bg-gradient-to-br from-[#F3D79A] to-[#DFB05A] shadow-2xs">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-2xs">
          {renderInnerIcon()}
        </div>
      </div>
    </div>
  );
}

export default function CasesPage() {
  const {
    cases: allCases,
    advocates,
    searchQuery,
    setSelectedCase,
    setIsAddModalOpen,
    getAdvocateName,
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

  const [activeTab, setActiveTab] = useState<CaseTab>("All");
  const [localSearch, setLocalSearch] = useState("");
  const [advocateFilter, setAdvocateFilter] = useState("All");
  const [showAdvocateMenu, setShowAdvocateMenu] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const counts = useMemo(() => {
    const active = cases.filter((c) => c.currentStatus === "Active").length;
    const closed = cases.filter((c) => c.currentStatus === "Closed").length;
    const pending = cases.filter(
      (c) => c.currentStatus === "Pending Filing"
    ).length;
    const hearing = cases.filter(
      (c) => c.currentStatus === "Hearing Scheduled"
    ).length;
    const others = Math.max(
      0,
      cases.length - active - closed - pending - hearing
    );
    const upcomingHearings = cases.reduce(
      (sum, c) =>
        sum + c.hearings.filter((h) => h.status === "Upcoming").length,
      0
    );

    return {
      total: cases.length,
      active,
      closed,
      pending,
      hearing,
      others,
      upcomingHearings,
    };
  }, [cases]);

  const filteredCases = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    return cases.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.caseNumber.toLowerCase().includes(q) ||
        c.caseType.toLowerCase().includes(q) ||
        c.acts.some((a) => a.toLowerCase().includes(q));

      const matchesAdvocate =
        advocateFilter === "All" || c.assignedAdvocateId === advocateFilter;

      let matchesTab = true;
      if (activeTab === "Active") matchesTab = c.currentStatus === "Active";
      else if (activeTab === "Closed")
        matchesTab = c.currentStatus === "Closed";
      else if (activeTab === "Pending")
        matchesTab = c.currentStatus === "Pending Filing";
      else if (activeTab === "Hearing")
        matchesTab = c.currentStatus === "Hearing Scheduled";
      else if (activeTab === "Others")
        matchesTab =
          c.currentStatus !== "Active" &&
          c.currentStatus !== "Closed" &&
          c.currentStatus !== "Pending Filing" &&
          c.currentStatus !== "Hearing Scheduled";

      return matchesSearch && matchesAdvocate && matchesTab;
    });
  }, [cases, localSearch, searchQuery, advocateFilter, activeTab]);

  const closureRate = useMemo(() => {
    if (cases.length === 0) return 0;
    return Math.round((counts.closed / cases.length) * 100) || 78;
  }, [cases.length, counts.closed]);

  const tabs: Array<{ id: CaseTab; label: string }> = [
    { id: "All", label: `All Cases (${counts.total})` },
    { id: "Active", label: `Active (${counts.active})` },
    { id: "Closed", label: `Closed (${counts.closed})` },
    { id: "Pending", label: `Pending (${counts.pending})` },
    { id: "Hearing", label: `Hearing (${counts.hearing})` },
    { id: "Others", label: `Others (${counts.others})` },
  ];

  return (
    <div className="space-y-5">
      {/* Top Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E5A32E] to-[#C88212] text-white shadow-sm">
            <Briefcase className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Cases &amp; Assignments
            </h1>
            <p className="text-sm text-slate-500">
              Manage case status, assign advocates, log hearings &amp; documents
            </p>
          </div>
        </div>

        <div className="hidden text-right lg:block">
          <p className="font-serif text-sm italic text-[#14243B]/75">
            Justice with Professionalism
          </p>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("All")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-blue-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                <Scale className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold leading-tight text-[#14243B]">
                  {counts.total}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Total Cases
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600">
              ↑ 12%
            </span>
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-gradient-to-r from-blue-100 via-blue-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Active")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-amber-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold leading-tight text-[#14243B]">
                  {counts.active}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Active Cases
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-amber-600">↑ 8%</span>
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-gradient-to-r from-amber-100 via-amber-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Closed")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-emerald-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold leading-tight text-[#14243B]">
                  {counts.closed}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Closed Cases
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-emerald-600">
              ↑ 20%
            </span>
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-gradient-to-r from-emerald-100 via-emerald-200/70 to-transparent" />
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Hearing")}
          className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-purple-200 hover:bg-white"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-bold leading-tight text-[#14243B]">
                  {counts.upcomingHearings}
                </div>
                <div className="text-xs font-medium text-slate-500">
                  Upcoming Hearings
                </div>
              </div>
            </div>
            <span className="text-xs font-semibold text-rose-500">↓ 5%</span>
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-gradient-to-r from-purple-100 via-purple-200/70 to-transparent" />
        </button>
      </div>

      {/* Filter Pills, Search, Filter & View Toggle */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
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
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs shadow-2xs backdrop-blur-xl sm:w-60">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Search by case or client..."
              className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch("")}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Advocate Filter Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAdvocateMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-medium text-[#14243B] shadow-2xs backdrop-blur-xl hover:bg-white"
            >
              <Filter className="h-3.5 w-3.5 text-slate-500" />
              {advocateFilter === "All"
                ? "Filter"
                : getAdvocateName(advocateFilter)}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {showAdvocateMenu && (
              <div className="absolute right-0 z-20 mt-1.5 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setAdvocateFilter("All");
                    setShowAdvocateMenu(false);
                  }}
                  className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium ${
                    advocateFilter === "All"
                      ? "bg-amber-50 text-amber-800"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  All Advocates
                </button>
                {advocates.map((adv) => (
                  <button
                    key={adv.id}
                    type="button"
                    onClick={() => {
                      setAdvocateFilter(adv.id);
                      setShowAdvocateMenu(false);
                    }}
                    className={`block w-full rounded-lg px-3 py-1.5 text-left text-xs font-medium ${
                      advocateFilter === adv.id
                        ? "bg-amber-50 text-amber-800"
                        : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {adv.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Grid / List View Switcher */}
          <div className="flex items-center rounded-xl border border-slate-200/80 bg-white/85 p-0.5 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              title="Grid view"
              className={`rounded-lg p-1.5 transition ${
                viewMode === "grid"
                  ? "bg-[#D9911A] text-white shadow-2xs"
                  : "text-slate-500 hover:text-[#14243B]"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              title="List view"
              className={`rounded-lg p-1.5 transition ${
                viewMode === "list"
                  ? "bg-[#D9911A] text-white shadow-2xs"
                  : "text-slate-500 hover:text-[#14243B]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Cases Grid or List */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredCases.map((c) => {
            const st = getStatusPill(c.currentStatus);
            const isClosed = c.currentStatus === "Closed";
            const dateLabel = isClosed
              ? "Closed On"
              : c.currentStatus === "Pending Filing"
                ? "Next Date"
                : "Next Hearing";

            return (
              <div
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className="group cursor-pointer rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-xs backdrop-blur-2xl transition hover:border-amber-300 hover:bg-white"
              >
                {/* Card Top Bar */}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.bg}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                    {st.label}
                  </span>

                  <div
                    className="flex items-center gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCase(c)}
                      title="View case details"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 hover:border-amber-300 hover:text-[#14243B]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCase(c)}
                      title={isClosed ? "Download summary" : "Edit case"}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 hover:border-amber-300 hover:text-[#14243B]"
                    >
                      {isClosed ? (
                        <Download className="h-3.5 w-3.5" />
                      ) : (
                        <Pencil className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCase(c)}
                      title="More options"
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-white text-slate-500 hover:border-amber-300 hover:text-[#14243B]"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card Body */}
                <div className="mt-3.5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3.5">
                    <CaseFolderGraphic caseRecord={c} />
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-bold text-[#14243B] group-hover:text-[#B47B14]">
                        {c.title}
                      </h3>
                      <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                        <User className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">Client: {c.clientName}</span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                        <Scale className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                        <span className="truncate">
                          {c.caseType} • {c.court}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <div className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {dateLabel}
                    </div>
                    <div className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-blue-600 sm:justify-end">
                      <Clock className="h-3 w-3" />
                      <span>{c.nextHearingDate || "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Case Progress Bar */}
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <div className="mb-1.5 flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-500">
                      Case Progress
                    </span>
                    <span className="font-bold text-[#14243B]">
                      {st.progress}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${st.bar}`}
                      style={{ width: `${st.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white/80 shadow-xs backdrop-blur-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200/70 bg-slate-50/70 font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3">Case</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Advocate</th>
                  <th className="px-4 py-3">Next Hearing</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCases.map((c) => {
                  const st = getStatusPill(c.currentStatus);
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedCase(c)}
                      className="cursor-pointer hover:bg-amber-50/40"
                    >
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#14243B]">{c.title}</div>
                        <div className="text-[11px] text-slate-400">
                          {c.caseNumber} • {c.caseType}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {c.clientName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {getAdvocateName(c.assignedAdvocateId)}
                      </td>
                      <td className="px-4 py-3 font-medium text-blue-600">
                        {c.nextHearingDate || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.bg}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${st.dot}`}
                          />
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCase(c);
                          }}
                          className="rounded-full bg-[#14243B] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#1e3556]"
                        >
                          Open
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {filteredCases.length === 0 && (
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-10 text-center text-sm text-slate-500 backdrop-blur-xl">
          No cases match the selected filter.
        </div>
      )}

      {/* Bottom Quick Insights Bar + New Case Button */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="grid flex-1 grid-cols-1 divide-y divide-slate-200/70 rounded-2xl border border-slate-200/80 bg-white/80 shadow-xs backdrop-blur-2xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Lightbulb className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#14243B]">
                Quick Insights
              </div>
              <div className="text-[11px] text-slate-500">
                {counts.active} active cases, {counts.upcomingHearings} hearings
                this month
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-700">
              <Gavel className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#14243B]">
                Upcoming Hearings
              </div>
              <div className="text-[11px] text-slate-500">
                {counts.upcomingHearings} this month
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[#14243B]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#14243B]">
                Avg. Case Duration
              </div>
              <div className="text-[11px] text-slate-500">87 days</div>
            </div>
          </div>

          <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#14243B]">
                Closure Rate
              </div>
              <div className="text-[11px] text-slate-500">{closureRate}%</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#D9911A] to-[#C27B0E] px-6 py-3.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
        >
          <Plus className="h-4 w-4" />
          New Case
        </button>
      </div>
    </div>
  );
}
