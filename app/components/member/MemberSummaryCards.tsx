"use client";

import React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileEdit,
  FileText,
  ReceiptIndianRupee,
} from "lucide-react";

interface MemberSummaryCounts {
  assignedDocuments: number;
  draftsInProgress: number;
  pendingQuotations: number;
  pendingApprovals: number;
  correctionRequests: number;
  completedDocuments: number;
}

export default function MemberSummaryCards({
  counts,
  activeStatusFilter,
  onSelectFilter,
}: {
  counts: MemberSummaryCounts;
  activeStatusFilter: string;
  onSelectFilter: (filter: string) => void;
}) {
  const cards = [
    {
      id: "All",
      label: "Assigned Documents",
      value: counts.assignedDocuments,
      icon: FileText,
      iconBg: "bg-slate-100 text-[#14243B]",
      borderHover: "hover:border-[#C5A065]/60",
      subtitle: "Total in your queue",
    },
    {
      id: "Draft in Progress",
      label: "Drafts in Progress",
      value: counts.draftsInProgress,
      icon: FileEdit,
      iconBg: "bg-blue-50 text-blue-600",
      borderHover: "hover:border-blue-300",
      subtitle: "Active drafting",
    },
    {
      id: "Pending Quotation",
      label: "Pending Quotations",
      value: counts.pendingQuotations,
      icon: ReceiptIndianRupee,
      iconBg: "bg-amber-50 text-[#CA8E1F]",
      borderHover: "hover:border-amber-300",
      subtitle: "Awaiting quote/payment",
    },
    {
      id: "Pending Approval",
      label: "Pending Approvals",
      value: counts.pendingApprovals,
      icon: Clock,
      iconBg: "bg-purple-50 text-purple-600",
      borderHover: "hover:border-purple-300",
      subtitle: "In partner review",
    },
    {
      id: "Correction Requested",
      label: "Correction Requests",
      value: counts.correctionRequests,
      icon: AlertCircle,
      iconBg: "bg-rose-50 text-rose-600",
      borderHover: "hover:border-rose-300",
      subtitle: "Client revisions",
    },
    {
      id: "Completed",
      label: "Completed Documents",
      value: counts.completedDocuments,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
      borderHover: "hover:border-emerald-300",
      subtitle: "Ready for registration",
    },
  ];

  return (
    <div className="animate-reveal-delay-1 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeStatusFilter === card.id;
        return (
          <button
            key={card.id}
            type="button"
            onClick={() =>
              onSelectFilter(isSelected && card.id !== "All" ? "All" : card.id)
            }
            className={`group relative overflow-hidden rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
              isSelected
                ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/40"
                : `border-slate-200/80 ${card.borderHover}`
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-slate-500">{card.label}</p>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.iconBg} transition-transform duration-200 group-hover:scale-110`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 text-2xl font-bold text-[#14243B]">
              {card.value}
            </p>
            <p className="mt-1 text-[11px] text-slate-400">{card.subtitle}</p>
          </button>
        );
      })}
    </div>
  );
}
