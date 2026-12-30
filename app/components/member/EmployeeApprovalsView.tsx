"use client";

import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  RefreshCw,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { useMember } from "../../context/MemberContext";

type ApprovalCategory =
  | "All"
  | "Pending approvals"
  | "Approved drafts"
  | "Rejected drafts"
  | "Correction requests";

interface ReviewItem {
  id: string;
  sourceType: "court-draft" | "conveyancing-doc" | "feedback";
  sourceId: string;
  title: string;
  reference: string;
  clientOrCase: string;
  reviewer: string;
  submittedDate: string;
  category: Exclude<ApprovalCategory, "All">;
  statusLabel: string;
  remarks?: string;
}

function getCategoryBadge(category: Exclude<ApprovalCategory, "All">) {
  switch (category) {
    case "Approved drafts":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Rejected drafts":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "Correction requests":
      return "border-amber-200 bg-amber-50 text-amber-800";
    default:
      return "border-purple-200 bg-purple-50 text-purple-700";
  }
}

export default function EmployeeApprovalsView() {
  const {
    currentEmployee,
    courtDrafts,
    documents,
    feedbacks,
    hasPermission,
    reviewCourtDraft,
    reviseCourtDraft,
    submitForApproval,
    resolveFeedback,
  } = useMember();

  const [activeTab, setActiveTab] = useState<ApprovalCategory>("All");
  const [selectedItem, setSelectedItem] = useState<ReviewItem | null>(null);
  const [revisionNote, setRevisionNote] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const canApproveLegal = hasPermission("approve_legal_draft");

  const reviewItems: ReviewItem[] = useMemo(() => {
    const items: ReviewItem[] = [];

    // 1. Court Team Drafts
    courtDrafts
      .filter(
        (d) =>
          d.submittedById === currentEmployee.id ||
          (canApproveLegal && d.approvalStatus === "Pending Approval")
      )
      .forEach((d) => {
        let category: Exclude<ApprovalCategory, "All"> = "Pending approvals";
        if (d.approvalStatus === "Approved") category = "Approved drafts";
        else if (d.approvalStatus === "Changes Requested")
          category = "Correction requests";

        items.push({
          id: `cd-${d.id}`,
          sourceType: "court-draft",
          sourceId: d.id,
          title: d.draftName,
          reference: d.caseNumber,
          clientOrCase: `Court Draft (${d.caseNumber})`,
          reviewer: d.reviewingSenior,
          submittedDate: d.submittedDate,
          category,
          statusLabel: d.approvalStatus,
          remarks: d.correctionRemarks,
        });
      });

    // 2. Conveyancing / Finance Documents
    documents
      .filter((doc) => doc.assignedToId === currentEmployee.id)
      .forEach((doc) => {
        let category: Exclude<ApprovalCategory, "All"> | null = null;
        if (
          doc.status === "Pending Approval" ||
          doc.approvalStage === "Internal Review"
        ) {
          category = "Pending approvals";
        } else if (
          doc.status === "Completed" ||
          doc.approvalStage === "Approved"
        ) {
          category = "Approved drafts";
        } else if (doc.status === "Correction Requested") {
          category = "Correction requests";
        } else if (
          doc.quotationStatus === "Rejected" ||
          doc.financialClearance === "Rejected"
        ) {
          category = "Rejected drafts";
        }

        if (category) {
          items.push({
            id: `doc-${doc.id}`,
            sourceType: "conveyancing-doc",
            sourceId: doc.id,
            title: doc.documentTitle,
            reference: doc.caseNumber,
            clientOrCase: doc.clientName,
            reviewer: doc.assignedBy,
            submittedDate: doc.updatedAt,
            category,
            statusLabel: doc.status,
            remarks: doc.draftNotes || doc.financialRemarks,
          });
        }
      });

    // 3. Client Feedback / Correction Requests
    feedbacks
      .filter((fb) => fb.assignedToId === currentEmployee.id && !fb.resolved)
      .forEach((fb) => {
        items.push({
          id: `fb-${fb.id}`,
          sourceType: "feedback",
          sourceId: fb.id,
          title: fb.documentTitle,
          reference: "Client Correction",
          clientOrCase: fb.clientName,
          reviewer: fb.clientName,
          submittedDate: fb.requestedAt,
          category: "Correction requests",
          statusLabel: "Correction Requested",
          remarks: fb.comment,
        });
      });

    return items;
  }, [courtDrafts, documents, feedbacks, currentEmployee.id, canApproveLegal]);

  const counts = useMemo(
    () => ({
      all: reviewItems.length,
      pending: reviewItems.filter((i) => i.category === "Pending approvals")
        .length,
      approved: reviewItems.filter((i) => i.category === "Approved drafts")
        .length,
      rejected: reviewItems.filter((i) => i.category === "Rejected drafts")
        .length,
      corrections: reviewItems.filter(
        (i) => i.category === "Correction requests"
      ).length,
    }),
    [reviewItems]
  );

  const filteredItems = useMemo(() => {
    if (activeTab === "All") return reviewItems;
    return reviewItems.filter((i) => i.category === activeTab);
  }, [reviewItems, activeTab]);

  const summaryCards: Array<{
    id: ApprovalCategory;
    label: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
  }> = [
    {
      id: "Pending approvals",
      label: "Pending approvals",
      count: counts.pending,
      icon: Clock,
      iconBg: "bg-purple-50 text-purple-600",
    },
    {
      id: "Approved drafts",
      label: "Approved drafts",
      count: counts.approved,
      icon: CheckCircle2,
      iconBg: "bg-emerald-50 text-emerald-600",
    },
    {
      id: "Rejected drafts",
      label: "Rejected drafts",
      count: counts.rejected,
      icon: XCircle,
      iconBg: "bg-rose-50 text-rose-600",
    },
    {
      id: "Correction requests",
      label: "Correction requests",
      count: counts.corrections,
      icon: AlertCircle,
      iconBg: "bg-amber-50 text-[#CA8E1F]",
    },
  ];

  const handleResubmit = (item: ReviewItem) => {
    if (item.sourceType === "court-draft") {
      reviseCourtDraft(item.sourceId, revisionNote || "Revised & resubmitted.");
    } else if (item.sourceType === "conveyancing-doc") {
      submitForApproval(item.sourceId);
    } else if (item.sourceType === "feedback") {
      resolveFeedback(item.sourceId);
    }
    setRevisionNote("");
    setSelectedItem(null);
    showToast("Updated and resubmitted for approval.");
  };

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
            <FileCheck2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Approvals &amp; Draft Reviews
            </h1>
            <p className="text-sm text-slate-500">
              Track approved drafts, pending reviews, rejections &amp; correction
              requests for {currentEmployee.name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("All")}
          className={`self-start rounded-full px-4 py-2 text-xs font-semibold transition ${
            activeTab === "All"
              ? "bg-[#14243B] text-white shadow-xs"
              : "border border-slate-200 bg-white/80 text-[#14243B] hover:bg-white"
          }`}
        >
          All Reviews ({counts.all})
        </button>
      </div>

      {/* 4 Clickable Summary / Filter Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          const isSelected = activeTab === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveTab(isSelected ? "All" : card.id)}
              className={`group rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                isSelected
                  ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/40"
                  : "border-slate-200/80 hover:border-[#C5A065]/60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">
                  {card.label}
                </p>
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${card.iconBg} transition-transform duration-200 group-hover:scale-110`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 text-2xl font-bold text-[#14243B]">
                {card.count}
              </p>
            </button>
          );
        })}
      </div>

      {/* Review Items Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filteredItems.map((item) => (
          <div
            key={item.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-xs backdrop-blur-2xl transition hover:border-[#C5A065]/70 hover:bg-white/95"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#B47B14]">
                  {item.reference}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getCategoryBadge(
                    item.category
                  )}`}
                >
                  {item.category}
                </span>
              </div>

              <h3 className="mt-2 text-sm font-bold text-[#14243B]">
                {item.title}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {item.clientOrCase} • Reviewer:{" "}
                <span className="font-semibold text-slate-700">
                  {item.reviewer}
                </span>
              </p>

              {item.remarks && (
                <div className="mt-2.5 rounded-xl border border-slate-200/70 bg-slate-50/80 px-3 py-2 text-[11px] text-slate-700">
                  <span className="font-semibold text-[#14243B]">Remarks: </span>
                  {item.remarks}
                </div>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <span className="text-[11px] text-slate-400">
                Updated: {item.submittedDate}
              </span>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#14243B] hover:border-[#CA8E1F]"
                >
                  <Eye className="h-3 w-3 text-[#CA8E1F]" />
                  View
                </button>

                {(item.category === "Correction requests" ||
                  item.category === "Rejected drafts") && (
                  <button
                    type="button"
                    onClick={() => handleResubmit(item)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#CA8E1F] px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B47B14]"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Resubmit
                  </button>
                )}

                {canApproveLegal &&
                  item.sourceType === "court-draft" &&
                  item.category === "Pending approvals" && (
                    <button
                      type="button"
                      onClick={() => {
                        reviewCourtDraft(item.sourceId, "Approved");
                        showToast("Draft approved.");
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700"
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Approve
                    </button>
                  )}
              </div>
            </div>
          </div>
        ))}

        {filteredItems.length === 0 && (
          <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white/75 p-10 text-center text-xs text-slate-500">
            No items in &ldquo;{activeTab}&rdquo;.
          </div>
        )}
      </div>

      {/* Review Detail Dialog */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getCategoryBadge(
                    selectedItem.category
                  )}`}
                >
                  {selectedItem.category}
                </span>
                <h3 className="mt-2 text-base font-bold text-[#14243B]">
                  {selectedItem.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedItem.reference} • {selectedItem.clientOrCase}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Reviewer</span>
                <span className="font-semibold text-[#14243B]">
                  {selectedItem.reviewer}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Submitted / Updated</span>
                <span className="font-semibold text-[#14243B]">
                  {selectedItem.submittedDate}
                </span>
              </div>
              {selectedItem.remarks && (
                <div className="rounded-xl bg-slate-50 p-3 text-slate-700">
                  <span className="font-semibold text-[#14243B]">
                    Review Remarks:{" "}
                  </span>
                  {selectedItem.remarks}
                </div>
              )}

              {(selectedItem.category === "Correction requests" ||
                selectedItem.category === "Rejected drafts") && (
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Revision Note (optional)
                  </label>
                  <input
                    type="text"
                    value={revisionNote}
                    onChange={(e) => setRevisionNote(e.target.value)}
                    placeholder="Describe corrections applied..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              {(selectedItem.category === "Correction requests" ||
                selectedItem.category === "Rejected drafts") && (
                <button
                  type="button"
                  onClick={() => handleResubmit(selectedItem)}
                  className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                >
                  Resubmit for Approval
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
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
