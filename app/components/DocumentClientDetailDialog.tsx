"use client";

import React, { useState } from "react";
import {
  X,
  ArrowRight,
  CheckCircle2,
  Phone,
  Mail,
  Calendar,
  MapPin,
  ExternalLink,
  FileText,
} from "lucide-react";

export type DocBuildStage =
  | "Billing"
  | "Quotation"
  | "Draft Preparation"
  | "Approval"
  | "In Review"
  | "Completed"
  | "Hold"
  | "Hold by Client";

export interface DocClientItem {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  stage: DocBuildStage;
  docCategory: string;
  createdAt: string;
  location?: string;
}

const STAGE_FLOW: DocBuildStage[] = [
  "Billing",
  "Quotation",
  "Draft Preparation",
  "Approval",
  "In Review",
  "Completed",
];

const STAGE_UPDATERS: Record<DocBuildStage, string> = {
  Billing: "Shilpa Khedkar",
  Quotation: "Prashant Gosavi",
  "Draft Preparation": "Tamanna Rohra",
  Approval: "Vaibhav Wable",
  "In Review": "Manju Shamdasani",
  Completed: "Rajesh Kumar",
  Hold: "Sagar Pujari",
  "Hold by Client": "Client Request",
};

function getStageProgress(stage: DocBuildStage): number {
  const idx = STAGE_FLOW.indexOf(stage);
  if (idx === -1) return 35;
  return Math.round(((idx + 1) / STAGE_FLOW.length) * 100);
}

function getNextStage(stage: DocBuildStage): DocBuildStage | null {
  const idx = STAGE_FLOW.indexOf(stage);
  if (idx === -1) return "Draft Preparation";
  if (idx >= STAGE_FLOW.length - 1) return null;
  return STAGE_FLOW[idx + 1];
}

export default function DocumentClientDetailDialog({
  client,
  onClose,
  onAdvanceStage,
}: {
  client: DocClientItem | null;
  onClose: () => void;
  onAdvanceStage: (clientId: string, nextStage: DocBuildStage) => void;
}) {
  const [activeTab, setActiveTab] = useState<
    "Info" | "Uploaded Documents" | "Timeline"
  >("Info");

  if (!client) return null;

  const progress = getStageProgress(client.stage);
  const nextStage = getNextStage(client.stage);
  const address = client.location || "Shivajinagar, Pune, Maharashtra";
  const currentStageIdx = STAGE_FLOW.indexOf(client.stage);

  const sampleDocs = [
    {
      name: `${client.docCategory.replace(/\s+/g, "_")}_Draft.pdf`,
      size: "1.8 MB",
      date: client.createdAt,
    },
    {
      name: `Client_KYC_${client.initials}.pdf`,
      size: "920 KB",
      date: client.createdAt,
    },
    {
      name: "Token_Receipt.pdf",
      size: "410 KB",
      date: client.createdAt,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAF7F0] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-sm font-bold text-white">
              {client.initials}
            </div>
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                {client.name}
              </h3>
              <p className="text-xs font-medium text-[#B47B14]">
                {client.docCategory}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50/70 px-6 text-xs font-semibold">
          {(["Info", "Uploaded Documents", "Timeline"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`mr-5 border-b-2 py-3 transition ${
                activeTab === tab
                  ? "border-[#CA8E1F] text-[#14243B]"
                  : "border-transparent text-slate-500 hover:text-slate-800"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="space-y-4 p-6 text-xs">
          {activeTab === "Info" && (
            <>
              {/* Progress Bar */}
              <div className="rounded-xl border border-[#E8DFCE] bg-[#FAF7F0]/70 p-4">
                <div className="flex items-center justify-between font-semibold">
                  <span className="text-[#14243B]">
                    Current Stage:{" "}
                    <span className="text-[#B47B14]">{client.stage}</span>
                  </span>
                  <span className="font-bold text-[#14243B]">{progress}%</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white border border-[#E8DFCE]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {STAGE_FLOW.map((s) => {
                    const isDone =
                      currentStageIdx >= STAGE_FLOW.indexOf(s);
                    return (
                      <span
                        key={s}
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          s === client.stage
                            ? "bg-[#CA8E1F] text-white"
                            : isDone
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-white text-slate-400 border border-slate-200"
                        }`}
                      >
                        {s}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Client Info */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <Phone className="h-3.5 w-3.5 text-[#B47B14]" />
                  <div>
                    <div className="text-[10px] text-slate-400">Phone</div>
                    <div className="font-bold text-[#14243B]">
                      {client.phone}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                  <Mail className="h-3.5 w-3.5 text-[#B47B14]" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-slate-400">Email</div>
                    <div className="truncate font-bold text-[#14243B]">
                      {client.email}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:col-span-2">
                  <Calendar className="h-3.5 w-3.5 text-[#B47B14]" />
                  <div>
                    <div className="text-[10px] text-slate-400">
                      Created Date
                    </div>
                    <div className="font-bold text-[#14243B]">
                      {client.createdAt}
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Map Card */}
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8DFCE] bg-[#FAF7F0] p-3.5">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B47B14]" />
                  <div>
                    <div className="text-[10px] font-semibold text-slate-500">
                      Client Location
                    </div>
                    <div className="font-bold text-[#14243B]">{address}</div>
                  </div>
                </div>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    address
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold text-[#14243B] hover:border-[#CA8E1F]"
                >
                  Open Map
                  <ExternalLink className="h-3 w-3 text-[#B47B14]" />
                </a>
              </div>
            </>
          )}

          {activeTab === "Uploaded Documents" && (
            <div className="space-y-2.5">
              {sampleDocs.map((doc) => (
                <div
                  key={doc.name}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/60 p-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="h-4 w-4 shrink-0 text-[#B47B14]" />
                    <div className="min-w-0">
                      <div className="truncate font-bold text-[#14243B]">
                        {doc.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {doc.size} • Uploaded {doc.date}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Uploaded
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === "Timeline" && (
            <div className="space-y-3">
              {STAGE_FLOW.map((stage, idx) => {
                const isDone = currentStageIdx > idx;
                const isCurrent = client.stage === stage;
                return (
                  <div key={stage} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                          isDone
                            ? "bg-emerald-500 text-white"
                            : isCurrent
                            ? "bg-[#CA8E1F] text-white ring-4 ring-[#CA8E1F]/20"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          idx + 1
                        )}
                      </div>
                      {idx < STAGE_FLOW.length - 1 && (
                        <div className="h-6 w-0.5 bg-slate-200" />
                      )}
                    </div>
                    <div className="flex flex-1 items-start justify-between pt-0.5">
                      <div>
                        <div
                          className={`font-semibold ${
                            isCurrent
                              ? "text-[#B47B14]"
                              : isDone
                              ? "text-[#14243B]"
                              : "text-slate-400"
                          }`}
                        >
                          {stage}
                        </div>
                        {(isDone || isCurrent) && (
                          <div className="text-[11px] text-slate-500">
                            Updated by:{" "}
                            <span className="font-semibold text-[#14243B]">
                              {STAGE_UPDATERS[stage]}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-500">
                        {isDone
                          ? "Completed"
                          : isCurrent
                          ? "In Progress"
                          : "Pending"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>

            {nextStage ? (
              <button
                type="button"
                onClick={() => onAdvanceStage(client.id, nextStage)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-4 py-2 font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
              >
                Move to {nextStage}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-4 py-2 font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Completed
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
