"use client";

import React, { useMemo, useState } from "react";
import {
  UserPlus,
  Search,
  Star,
  LayoutGrid,
  List,
  ChevronDown,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";
import type { CaseRecord } from "../types/crm";

type KpiFilter = "all" | "vip" | "pending_kyc" | "dues";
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
  const { cases, searchQuery, setIsAddModalOpen, setSelectedCase } = useCRM();

  const [kpiFilter, setKpiFilter] = useState<KpiFilter>("all");
  const [localSearch, setLocalSearch] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("name_asc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [vipOverrides, setVipOverrides] = useState<Record<string, boolean>>({});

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

  const filteredClients = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    const list = clientProfiles.filter((c) => {
      if (kpiFilter === "vip" && !c.isVip) return false;
      if (kpiFilter === "pending_kyc" && c.kycStatus !== "Pending KYC")
        return false;
      if (kpiFilter === "dues" && c.dueAmount <= 0) return false;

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
  }, [clientProfiles, kpiFilter, localSearch, searchQuery, sortBy]);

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
          className={`rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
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
          className={`rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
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
          className={`rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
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
          className={`rounded-2xl border bg-white/45 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm ${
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

      {/* Search, Sort & View Toggle Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-3 shadow-xs">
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

        <div className="flex items-center gap-2.5">
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="appearance-none rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-2 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none hover:bg-slate-50"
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
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredClients.map((client) => (
            <div
              key={client.id}
              onClick={() => setSelectedCase(client.primaryCase)}
              className="cursor-pointer rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-5 shadow-xs transition hover:border-amber-300 hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#14243B] text-sm font-bold text-amber-300">
                    {getInitials(client.name)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#14243B]">
                      {client.name}
                    </h3>
                    <p className="text-xs text-slate-500">{client.company}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => toggleVip(e, client)}
                  className="rounded-lg p-1 hover:bg-slate-100"
                  title={client.isVip ? "Remove VIP" : "Mark as VIP"}
                >
                  <Star
                    className={`h-4 w-4 ${
                      client.isVip
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700">
                  {client.accountType}
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                    client.kycStatus === "Verified"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {client.kycStatus}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 border-t border-slate-100 pt-3.5 text-center">
                <div>
                  <div className="text-[11px] text-slate-400">Active</div>
                  <div className="mt-0.5 text-sm font-bold text-[#14243B]">
                    {client.activeCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Closed</div>
                  <div className="mt-0.5 text-sm font-bold text-emerald-600">
                    {client.closedCount}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">Due</div>
                  <div
                    className={`mt-0.5 text-sm font-bold ${
                      client.dueAmount > 0 ? "text-rose-600" : "text-slate-400"
                    }`}
                  >
                    {formatINR(client.dueAmount)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-xs">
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
        <div className="rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl py-12 text-center text-sm text-slate-500">
          No clients match the current filter.
        </div>
      )}
    </div>
  );
}
