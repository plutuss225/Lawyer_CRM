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
  UserCheck,
} from "lucide-react";

const FIRM_EMPLOYEES = [
  "Tamanna Rohra",
  "Manju Shamdasani",
  "Payal Nagrani",
  "Prashant Gosavi",
  "Vaibhav Wable",
  "Shilpa Khedkar",
  "Rohan Deshmukh",
  "Sneha Kulkarni",
];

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
  docCategories?: string[];
  createdAt: string;
  location?: string;
  holdReason?: string;
  heldFromStage?: DocBuildStage;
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
  const [assignedEmployee, setAssignedEmployee] = useState<string>(
    FIRM_EMPLOYEES[0]
  );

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
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#E8DFCE] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modern Stylish Header */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#14243B] via-[#1C3252] to-[#243E63] px-6 py-5 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#CA8E1F] to-[#E6B85C] text-base font-bold text-white shadow-md">
                {client.initials}
              </div>
              <div>
                <div className="flex flex-wrap gap-1">
                  {(client.docCategories && client.docCategories.length > 0
                    ? client.docCategories
                    : [client.docCategory]
                  ).map((doc) => (
                    <span
                      key={doc}
                      className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-300"
                    >
                      {doc}
                    </span>
                  ))}
                </div>
                <h3 className="mt-1 text-lg font-bold tracking-tight">
                  {client.name}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-white/10 p-2 text-white/80 transition hover:bg-white/20 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modern Pill Tabs */}
        <div className="flex gap-1.5 border-b border-slate-100 bg-[#FAF7F0]/70 px-6 py-2.5 text-xs font-semibold">
          {(["Info", "Uploaded Documents", "Timeline"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-3.5 py-1.5 transition ${
                activeTab === tab
                  ? "bg-[#CA8E1F] text-white shadow-2xs"
                  : "text-slate-600 hover:bg-white hover:text-[#14243B]"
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
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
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
                <div className="flex items-center justify-between gap-2 rounded-xl border border-[#E8DFCE] bg-[#FAF7F0]/70 p-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <UserCheck className="h-3.5 w-3.5 shrink-0 text-[#B47B14]" />
                    <div className="min-w-0">
                      <div className="text-[10px] text-slate-500">
                        Assign to Employee
                      </div>
                      <select
                        value={assignedEmployee}
                        onChange={(e) => setAssignedEmployee(e.target.value)}
                        className="mt-0.5 w-full bg-transparent font-bold text-[#14243B] outline-none"
                      >
                        {FIRM_EMPLOYEES.map((emp) => (
                          <option key={emp} value={emp}>
                            {emp}
                          </option>
                        ))}
                      </select>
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
          {client.holdReason && (
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs text-rose-800">
              <span className="font-bold">Hold Reason:</span> {client.holdReason}
              {client.heldFromStage && (
                <span className="ml-2 text-[11px] text-rose-600">
                  (Held from: {client.heldFromStage})
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function EditClientDialog({
  client,
  categories,
  onClose,
  onSave,
}: {
  client: DocClientItem | null;
  categories: string[];
  onClose: () => void;
  onSave: (updated: DocClientItem) => void;
}) {
  const [name, setName] = useState(client?.name ?? "");
  const [phone, setPhone] = useState(client?.phone ?? "");
  const [email, setEmail] = useState(client?.email ?? "");
  const [docCategory, setDocCategory] = useState(client?.docCategory ?? "");
  const [selectedDocs, setSelectedDocs] = useState<string[]>(
    client?.docCategories ?? (client?.docCategory ? [client.docCategory] : [])
  );

  React.useEffect(() => {
    if (client) {
      setName(client.name);
      setPhone(client.phone);
      setEmail(client.email);
      setDocCategory(client.docCategory);
      setSelectedDocs(
        client.docCategories && client.docCategories.length > 0
          ? client.docCategories
          : [client.docCategory]
      );
    }
  }, [client]);

  if (!client) return null;

  const toggleDoc = (cat: string) => {
    setSelectedDocs((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const initials = name
      .trim()
      .split(/\s+/)
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    const docs = selectedDocs.length > 0 ? selectedDocs : [docCategory];
    onSave({
      ...client,
      name: name.trim(),
      initials,
      phone,
      email,
      docCategory: docs[0],
      docCategories: docs,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-[#14243B]">Edit Client</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-slate-600">
              Client Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">
              Phone
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
            />
          </div>
          <div>
            <label className="mb-1 block font-semibold text-slate-600">
              Needed Documents ({selectedDocs.length} selected)
            </label>
            <div className="max-h-36 space-y-1 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {categories.map((cat) => (
                <label
                  key={cat}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 hover:bg-[#FAF7F0]"
                >
                  <input
                    type="checkbox"
                    checked={selectedDocs.includes(cat)}
                    onChange={() => toggleDoc(cat)}
                    className="h-3.5 w-3.5 rounded border-slate-300 text-[#CA8E1F]"
                  />
                  <span className="text-[11px] font-medium text-[#14243B]">
                    {cat}
                  </span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#CA8E1F] px-4 py-2 font-semibold text-white hover:bg-[#B47B14]"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function HoldReasonDialog({
  target,
  onClose,
  onConfirm,
}: {
  target: { client: DocClientItem; holdType: "Hold" | "Hold by Client" } | null;
  onClose: () => void;
  onConfirm: (
    clientId: string,
    holdType: "Hold" | "Hold by Client",
    reason: string,
    heldFromStage: DocBuildStage
  ) => void;
}) {
  const [reason, setReason] = useState("");

  if (!target) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    onConfirm(
      target.client.id,
      target.holdType,
      reason.trim(),
      target.client.stage
    );
    setReason("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-[#14243B]">
            {target.holdType} — {target.client.name}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <p className="text-slate-500">
            Current stage{" "}
            <span className="font-bold text-[#14243B]">
              {target.client.stage}
            </span>{" "}
            will be saved. Please enter the reason for holding:
          </p>
          <textarea
            required
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Enter reason for hold..."
            className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-[#CA8E1F]"
          />
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700"
            >
              Confirm {target.holdType}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
