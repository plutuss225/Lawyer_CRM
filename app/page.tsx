"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import DocumentClientDetailDialog, {
  DocClientItem,
  DocBuildStage,
} from "./components/DocumentClientDetailDialog";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { CASE_OVERVIEW_MONTHS } from "./data/seedData";
import { useCRM } from "./context/CRMContext";
import { useAuthMe } from "./hooks/useAuthMe";
import {
  CasesIcon,
  ClientsIcon,

  
  DocumentsIcon,
  ScalesIcon,
} from "./components/Icons";

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const caseOverviewConfig = {
  active: { label: "Active", color: "#4B83E5" },
  closed: { label: "Closed", color: "#CA8E1F" },
} satisfies ChartConfig;

const caseStatusConfig = {
  active: { label: "Active", color: "#3B82F6" },
  closed: { label: "Closed", color: "#CA8E1F" },
  onHold: { label: "On Hold", color: "#1D4ED8" },
} satisfies ChartConfig;

const revenueConfig = {
  revenue: { label: "Revenue (₹ Lakhs)", color: "#3B82F6" },
} satisfies ChartConfig;

const REVENUE_DATA = [
  { month: "Jul", revenue: 7.8 },
  { month: "Aug", revenue: 9.0 },
  { month: "Sep", revenue: 6.0 },
  { month: "Oct", revenue: 13.0 },
  { month: "Nov", revenue: 9.8 },
  { month: "Dec", revenue: 10.8 },
];

export default function DashboardPage() {
  const { cases, setSelectedCase, setIsAddModalOpen, getAdvocateName } = useCRM();
  const { adminUser } = useAuthMe();
  const [selectedAlertClient, setSelectedAlertClient] =
    useState<DocClientItem | null>(null);

  const rawUserName = adminUser?.full_name || adminUser?.name || "Rajesh Kumar";
  const welcomeName = rawUserName.startsWith("Adv.")
    ? rawUserName
    : `Adv. ${rawUserName}`;

  const stats = useMemo(() => {
    const activeCount = cases.filter((c) => c.currentStatus !== "Closed").length;
    const closedCount = cases.filter((c) => c.currentStatus === "Closed").length;
    const outstandingFees = cases.reduce(
      (sum, c) => sum + Math.max(0, c.feeAmount - c.paidAmount),
      0
    );
    const uniqueClients = new Set(cases.map((c) => c.clientName)).size;
    return {
      totalClients: 244 + uniqueClients,
      activeCases: 183 + activeCount,
      closedCases: 61 + closedCount,
      outstandingFees: 320000 + outstandingFees,
    };
  }, [cases]);

  const upcomingHearings = useMemo(() => {
    return cases
      .filter((c) => c.currentStatus !== "Closed" && c.nextHearingDate)
      .sort((a, b) => a.nextHearingDate.localeCompare(b.nextHearingDate));
  }, [cases]);

  return (
    <>
      {/* Modern Hero Banner with Background Illustration */}
      <div className="animate-reveal relative -mt-3 overflow-visible rounded-2xl bg-transparent px-5 pt-1 pb-5 sm:px-8 sm:pt-2 sm:pb-6 text-[#14243B]">
        <div className="relative z-10 max-w-2xl space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0] border border-[#D99B26]/40 px-3.5 py-1 text-xs font-semibold text-[#B47B14]">
            ★ LegalDesk Practice Suite
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14243B]">
            Welcome back, {welcomeName}
          </h2>
          <p className="hidden sm:block text-sm text-slate-600 max-w-xl">
            You have{" "}
            <span className="font-semibold text-[#14243B]">
              {upcomingHearings.length} upcoming hearings
            </span>{" "}
            and{" "}
            <span className="font-semibold text-[#14243B]">
              {stats.activeCases} active cases
            </span>{" "}
            across District &amp; High Courts.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-full bg-[#CA8E1F] px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-[#B47B14] transition"
            >
              + Add Client &amp; Case
            </button>
            <Link
              href="/hearings"
              className="rounded-full border border-[#14243B]/25 bg-transparent px-5 py-2.5 text-xs font-semibold text-[#14243B] hover:bg-white/60 transition"
            >
              View Hearing Calendar →
            </Link>
          </div>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="animate-reveal-delay-1 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Link
          href="/clients"
          className="group relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-3.5 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#C5A065]/60"
        >
          <div className="flex items-start justify-between gap-1">
            <p className="text-xs sm:text-sm font-medium text-slate-500">Total Clients</p>
            <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-[#14243B] transition-transform duration-200 group-hover:scale-110">
              <ClientsIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <ClientsIcon className="fill-current [&_*]:fill-current pointer-events-none absolute -right-2 -bottom-2 h-16 w-16 sm:h-20 sm:w-20 text-[#14243B] opacity-[0.06]" />
          <p className="mt-1 text-xl sm:text-3xl font-bold text-[#14243B] truncate">
            {stats.totalClients}
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs font-semibold text-emerald-600">
            ↑ 12%{" "}
            <span className="font-normal text-slate-400">vs last month</span>
          </p>
        </Link>
        <Link
          href="/cases"
          className="group relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-3.5 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#4B83E5]/50"
        >
          <div className="flex items-start justify-between gap-1">
            <p className="text-xs sm:text-sm font-medium text-slate-500">Active Cases</p>
            <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#4B83E5] transition-transform duration-200 group-hover:scale-110">
              <CasesIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <CasesIcon className="fill-current [&_*]:fill-current pointer-events-none absolute -right-2 -bottom-2 h-16 w-16 sm:h-20 sm:w-20 text-[#4B83E5] opacity-[0.08]" />
          <p className="mt-1 text-xl sm:text-3xl font-bold text-[#14243B] truncate">
            {stats.activeCases}
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs font-semibold text-emerald-600">
            ↑ 8%{" "}
            <span className="font-normal text-slate-400">vs last month</span>
          </p>
        </Link>
        <Link
          href="/cases"
          className="group relative block overflow-hidden rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-3.5 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-emerald-400/50"
        >
          <div className="flex items-start justify-between gap-1">
            <p className="text-xs sm:text-sm font-medium text-slate-500">Closed Cases</p>
            <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 transition-transform duration-200 group-hover:scale-110">
              <ScalesIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <ScalesIcon className="fill-current [&_*]:fill-current pointer-events-none absolute -right-2 -bottom-2 h-16 w-16 sm:h-20 sm:w-20 text-emerald-600 opacity-[0.07]" />
          <p className="mt-1 text-xl sm:text-3xl font-bold text-[#14243B] truncate">
            {stats.closedCases}
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs font-semibold text-emerald-600">
            ↑ 5%{" "}
            <span className="font-normal text-slate-400">vs last month</span>
          </p>
        </Link>
        <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-3.5 sm:p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#C5A065]/60">
          <div className="flex items-start justify-between gap-1">
            <p className="text-xs sm:text-sm font-medium text-slate-500">
              Outstanding Fees
            </p>
            <div className="flex h-7 w-7 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-[#C5A065] transition-transform duration-200 group-hover:scale-110">
              <DocumentsIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </div>
          </div>
          <DocumentsIcon className="fill-current [&_*]:fill-current pointer-events-none absolute -right-2 -bottom-2 h-16 w-16 sm:h-20 sm:w-20 text-[#C5A065] opacity-[0.1]" />
          <p className="mt-1 text-xl sm:text-3xl font-bold text-[#14243B] truncate">
            {formatINR(stats.outstandingFees)}
          </p>
          <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs font-semibold text-amber-600">
            ↑ 3% <span className="font-normal text-slate-400">pending</span>
          </p>
        </div>
      </div>



      {/* Middle Grid */}
      <div className="animate-reveal-delay-2 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Case Overview Bar Chart */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#14243B]">
              Case Overview
            </h3>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#4B83E5]" />
                Active
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#D4AD6A]" />
                Closed
              </span>
            </div>
          </div>
          <ChartContainer config={caseOverviewConfig} className="h-72 w-full mt-auto">
            <BarChart data={CASE_OVERVIEW_MONTHS} accessibilityLayer>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <ChartTooltip
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar
                dataKey="closed"
                fill="var(--color-closed)"
                radius={[4, 4, 0, 0]}
              />
              <Bar
                dataKey="active"
                fill="var(--color-active)"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>

        {/* Upcoming Hearings */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-[#14243B]">
              Upcoming Hearings
            </h3>
            <Link
              href="/hearings"
              className="text-xs font-semibold text-[#4B83E5] hover:underline"
            >
              View All →
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingHearings.slice(0, 4).map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className="flex w-full items-start gap-3 rounded-xl border border-slate-100 p-3 text-left hover:bg-slate-50 transition"
              >
                <span
                  className={`mt-1 h-4 w-4 shrink-0 rounded-full border-2 ${idx === 0
                    ? "border-[#4B83E5]"
                    : idx === 1
                      ? "border-[#D4AD6A]"
                      : "border-slate-400"
                    }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#4B83E5]">
                    {c.nextHearingDate} • {c.hearings[0]?.time || "10:30 AM"}
                  </p>
                  <p className="truncate text-sm font-bold text-[#14243B]">
                    {c.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {c.court} • {getAdvocateName(c.assignedAdvocateId)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Calendar Widget */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-base font-bold text-[#14243B]">
              December 2026
            </h3>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400 mb-2">
            <span>Su</span>
            <span>Mo</span>
            <span>Tu</span>
            <span>We</span>
            <span>Th</span>
            <span>Fr</span>
            <span>Sa</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            <span />
            <span />
            {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
              const dateStr = `2026-12-${String(day).padStart(2, "0")}`;
              const hasHearing = upcomingHearings.some(
                (h) => h.nextHearingDate === dateStr
              );
              const isToday = day === 17;
              return (
                <Link
                  key={day}
                  href="/hearings"
                  className={`flex h-7 w-7 mx-auto items-center justify-center rounded-full font-medium transition ${hasHearing
                    ? "bg-[#4B83E5] text-white font-bold"
                    : isToday
                      ? "bg-[#14243B] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                    }`}
                >
                  {day}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stalled Documents Alert (15+ Days in Same Stage) */}
      <div className="animate-reveal-delay-1 rounded-2xl border border-amber-300/70 bg-amber-50/75 backdrop-blur-2xl p-4 sm:p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-500 text-white text-xs font-bold">
              !
            </span>
            <div>
              <h3 className="text-sm font-bold text-[#14243B]">
                Stage Delay Alerts (15+ Days in Same Stage)
              </h3>
              <p className="text-[11px] text-slate-600">
                Documents that have not progressed for 15 or more days
              </p>
            </div>
          </div>
          <Link
            href="/real-estate-documents"
            className="text-xs font-semibold text-[#B47B14] hover:underline"
          >
            Review Documents →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
          {[
            {
              id: "alert-1",
              name: "Pratik Shinde",
              initials: "PS",
              phone: "+91 98765 43210",
              email: "pratik.shinde@gmail.com",
              docCategory: "AGREEMENT TO SALE",
              stage: "Billing" as DocBuildStage,
              createdAt: "02 Dec 2026",
              days: 18,
            },
            {
              id: "alert-2",
              name: "Meena Joshi",
              initials: "MJ",
              phone: "+91 91234 56780",
              email: "meena.joshi@gmail.com",
              docCategory: "GIFT DEED",
              stage: "Hold by Client" as DocBuildStage,
              createdAt: "29 Nov 2026",
              days: 21,
            },
            {
              id: "alert-3",
              name: "Anjali Bhosale",
              initials: "AB",
              phone: "+91 98111 22446",
              email: "anjali.bhosale@gmail.com",
              docCategory: "RERA COMPLAINT",
              stage: "Hold by Client" as DocBuildStage,
              createdAt: "02 Dec 2026",
              days: 18,
            },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedAlertClient(item)}
              className="flex w-full items-center justify-between rounded-xl border border-amber-200/80 bg-white/80 p-3 text-left text-xs transition hover:border-[#CA8E1F]"
            >
              <div className="min-w-0">
                <div className="truncate font-bold text-[#14243B]">
                  {item.name}
                </div>
                <div className="truncate text-[11px] text-slate-500">
                  {item.docCategory} • {item.stage}
                </div>
              </div>
              <span className="ml-2 shrink-0 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                {item.days}d
              </span>
            </button>
          ))}
        </div>
      </div>
      {/* Bottom Row: Case Status Donut + Revenue Trend Bar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Case Status Horizontal Bar Chart Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#C5A065]/50">
          <h3 className="text-base font-bold text-[#14243B] mb-4">
            Case Status
          </h3>
          <ChartContainer config={caseStatusConfig} className="h-44 w-full">
            <BarChart
              data={[
                { status: "Active", count: stats.activeCases, fill: "#3B82F6" },
                { status: "Closed", count: stats.closedCases, fill: "#D4AD6A" },
                { status: "On Hold", count: 18, fill: "#1D4ED8" },
              ]}
              layout="vertical"
              margin={{ left: 10, right: 16 }}
              accessibilityLayer
            >
              <CartesianGrid horizontal={false} strokeDasharray="3 3" />
              <XAxis type="number" hide />
              <YAxis
                dataKey="status"
                type="category"
                tickLine={false}
                axisLine={false}
                width={60}
              />
              <ChartTooltip
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={22}>
                <Cell fill="#3B82F6" />
                <Cell fill="#CA8E1F" />
                <Cell fill="#1D4ED8" />
              </Bar>
            </BarChart>
          </ChartContainer>
        </div>

        {/* Revenue Trend Line Graph Card */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#4B83E5]/50">
          <h3 className="text-base font-bold text-[#14243B] mb-4">
            Revenue Trend
          </h3>
          <ChartContainer config={revenueConfig} className="h-44 w-full">
            <LineChart data={REVENUE_DATA} accessibilityLayer>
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
                tickFormatter={(v) => `${v}L`}
                width={32}
              />
              <ChartTooltip
                content={<ChartTooltipContent indicator="line" />}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="var(--color-revenue)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#FFFFFF", stroke: "#3B82F6", strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ChartContainer>
        </div>
      </div>

      <DocumentClientDetailDialog
        client={selectedAlertClient}
        onClose={() => setSelectedAlertClient(null)}
        onAdvanceStage={(_id, nextStage) =>
          setSelectedAlertClient((prev) =>
            prev ? { ...prev, stage: nextStage } : null
          )
        }
      />
    </>
  );
}
