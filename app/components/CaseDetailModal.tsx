"use client";

import React, { useState } from "react";
import {
  Advocate,
  CaseRecord,
  CaseStatus,
  HearingRecord,
  LegalDocument,
} from "../types/crm";
import { CloseIcon, PlusIcon } from "./Icons";

interface CaseDetailModalProps {
  caseItem: CaseRecord | null;
  advocates: Advocate[];
  onClose: () => void;
  onUpdateCase: (updated: CaseRecord) => void;
}

type DetailTab =
  | "Overview"
  | "Parties"
  | "Hearings"
  | "Documents"
  | "Billing"
  | "Activity";

const TABS: DetailTab[] = [
  "Overview",
  "Parties",
  "Hearings",
  "Documents",
  "Billing",
  "Activity",
];

export default function CaseDetailModal({
  caseItem,
  advocates,
  onClose,
  onUpdateCase,
}: CaseDetailModalProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>("Overview");
  const [isEditing, setIsEditing] = useState(false);

  const [newHearingDate, setNewHearingDate] = useState("2026-12-17");
  const [newHearingTime, setNewHearingTime] = useState("10:30 AM");
  const [whatHappened, setWhatHappened] = useState("");
  const [nextDate, setNextDate] = useState("2026-12-30");
  const [requiredDocs, setRequiredDocs] = useState("");
  const [docCategory, setDocCategory] =
    useState<LegalDocument["category"]>("Court Order");

  if (!caseItem) return null;

  const assignedAdvocate = advocates.find(
    (a) => a.id === caseItem.assignedAdvocateId
  );

  const handleStatusChange = (status: CaseStatus) => {
    onUpdateCase({ ...caseItem, currentStatus: status });
  };

  const handleAdvocateChange = (advocateId: string) => {
    onUpdateCase({ ...caseItem, assignedAdvocateId: advocateId });
  };

  const handleAddHearing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!whatHappened.trim()) return;

    const newHearing: HearingRecord = {
      id: `h-${Date.now()}`,
      date: newHearingDate,
      time: newHearingTime,
      court: caseItem.court,
      whatHappened: whatHappened.trim(),
      nextHearingDate: nextDate,
      requiredDocuments: requiredDocs
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      status: "Completed",
    };

    onUpdateCase({
      ...caseItem,
      nextHearingDate: nextDate || caseItem.nextHearingDate,
      hearings: [newHearing, ...caseItem.hearings],
    });

    setWhatHappened("");
    setRequiredDocs("");
  };

  const handleUploadDoc = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const today = new Date().toISOString().split("T")[0];
    const newDocs: LegalDocument[] = Array.from(files).map((f, idx) => ({
      id: `doc-${Date.now()}-${idx}`,
      name: f.name.replace(/\.[^/.]+$/, ""),
      category: docCategory,
      fileName: f.name,
      fileSize:
        f.size > 1024 * 1024
          ? `${(f.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: today,
      caseId: caseItem.id,
      caseTitle: caseItem.title,
      clientName: caseItem.clientName,
      status: "Verified",
    }));

    onUpdateCase({
      ...caseItem,
      documents: [...newDocs, ...caseItem.documents],
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs">
      <div className="h-full sm:h-auto sm:max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-none sm:rounded-2xl bg-[#F4F6F9] sm:bg-white shadow-2xl border-0 sm:border sm:border-slate-200">
        {/* Top Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-slate-200 px-4 sm:px-6 pt-4 sm:pt-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
              <div className="hidden sm:flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#14243B] text-xl">
                📁
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-xl font-bold text-[#14243B] truncate">
                  {caseItem.caseNumber} &ndash; {caseItem.title}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                    ⚖️ {caseItem.caseType}
                  </span>
                  <span>🏛️ {caseItem.court}</span>
                  <span>📅 Filing Date: {caseItem.filingDate}</span>
                  <span>
                    📅 Next Hearing: {caseItem.nextHearingDate || "—"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing((v) => !v)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {isEditing ? "Done" : "Edit"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-800"
                title="Close"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pill Tab Bar */}
          <div className="mt-3 sm:mt-4 flex gap-1.5 overflow-x-auto pb-3 sm:pb-0">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`whitespace-nowrap rounded-full sm:rounded-b-none sm:rounded-t-xl px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold transition border-b-0 sm:border-b-2 ${
                  activeTab === tab
                    ? "bg-[#14243B] text-white sm:border-[#C5A065]"
                    : "bg-slate-100 sm:bg-slate-50 text-slate-600 border-transparent hover:bg-slate-200/70 sm:hover:bg-slate-100"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="p-4 sm:p-6">
          {/* OVERVIEW TAB */}
          {activeTab === "Overview" && (
            <div className="space-y-5 sm:space-y-6">
              {/* 4 Summary KPI Cards */}
              <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
                <div className="flex items-center gap-3.5 rounded-2xl bg-[#F7F9FC] p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6EFFD] text-[#1D63DC] text-xl">
                    📁
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Case Status
                    </p>
                    <select
                      value={
                        caseItem.currentStatus === "Closed"
                          ? "Closed"
                          : "Active"
                      }
                      onChange={(e) =>
                        handleStatusChange(e.target.value as CaseStatus)
                      }
                      className={`mt-1 cursor-pointer rounded-full px-3 py-0.5 text-xs font-semibold focus:outline-none ${
                        caseItem.currentStatus === "Closed"
                          ? "bg-slate-200 text-slate-700"
                          : "bg-[#DCFCE7] text-[#15803D]"
                      }`}
                    >
                      <option value="Active">Active</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-[#F7F9FC] p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E6EFFD] text-[#1D63DC] text-xl">
                    📅
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Next Hearing
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-[#14243B]">
                      {caseItem.nextHearingDate || "Not Set"}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      ({caseItem.hearings[0]?.time || "10:30 AM"})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-[#FFF9F0] p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FDECD2] text-[#EA580C] text-xl">
                    📝
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Pending Tasks
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#14243B]">
                      {caseItem.documents.length}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl bg-[#F4FAF6] p-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#DCFCE7] text-[#16A34A] text-xl font-bold">
                    ₹
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Outstanding Fees
                    </p>
                    <p className="mt-0.5 text-lg font-bold text-[#14243B]">
                      ₹
                      {Math.max(
                        0,
                        caseItem.feeAmount - caseItem.paidAmount
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              </div>

              {/* 3-Column Bottom Grid: Case Details, Case Timeline, Quick Actions */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
                {/* Col 1: Case Details */}
                <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <h3 className="text-sm font-bold text-[#14243B]">
                    ℹ️ Case Details
                  </h3>
                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="grid grid-cols-2 py-2">
                      <span className="text-slate-500">Case Title</span>
                      <span className="font-semibold text-[#14243B]">
                        {caseItem.title}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-2">
                      <span className="text-slate-500">Case Type</span>
                      <span className="font-medium text-slate-800">
                        {caseItem.caseType}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-2">
                      <span className="text-slate-500">Court</span>
                      <span className="font-medium text-slate-800">
                        {caseItem.court}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-2">
                      <span className="text-slate-500">Case Number</span>
                      <span className="font-medium text-slate-800">
                        {caseItem.caseNumber}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 py-2">
                      <span className="text-slate-500">Filing Date</span>
                      <span className="font-medium text-slate-800">
                        {caseItem.filingDate}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 items-center py-2">
                      <span className="text-slate-500">Assigned Advocate</span>
                      {isEditing ? (
                        <select
                          value={caseItem.assignedAdvocateId}
                          onChange={(e) => handleAdvocateChange(e.target.value)}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          {advocates.map((adv) => (
                            <option key={adv.id} value={adv.id}>
                              {adv.name}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-semibold text-[#14243B]">
                          {assignedAdvocate?.name}
                        </span>
                      )}
                    </div>
                    {isEditing && (
                      <div className="grid grid-cols-2 items-center py-2">
                        <span className="text-slate-500">Status</span>
                        <select
                          value={caseItem.currentStatus}
                          onChange={(e) =>
                            handleStatusChange(e.target.value as CaseStatus)
                          }
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                        >
                          <option value="Active">Active</option>
                          <option value="Pending Filing">Pending Filing</option>
                          <option value="Hearing Scheduled">
                            Hearing Scheduled
                          </option>
                          <option value="Judgment Reserved">
                            Judgment Reserved
                          </option>
                          <option value="Closed">Closed</option>
                        </select>
                      </div>
                    )}
                  </div>
                </div>

                {/* Col 2: Case Timeline */}
                <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#14243B]">
                      🕒 Case Timeline
                    </h3>
                    <button
                      onClick={() => setActiveTab("Activity")}
                      className="text-xs font-semibold text-[#4B83E5] hover:underline"
                    >
                      View All →
                    </button>
                  </div>
                  <div className="relative pl-6 space-y-4 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                    <div className="relative">
                      <span className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-[10px] text-white">
                        ✓
                      </span>
                      <p className="text-[11px] text-slate-400">
                        {caseItem.filingDate}
                      </p>
                      <p className="text-xs font-bold text-[#14243B]">
                        Case registered
                      </p>
                    </div>
                    {caseItem.nextHearingDate && (
                      <div className="relative">
                        <span className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#4B83E5] text-[10px] text-white">
                          📅
                        </span>
                        <p className="text-[11px] text-slate-400">
                          {caseItem.nextHearingDate}
                        </p>
                        <p className="text-xs font-bold text-[#14243B]">
                          Next Hearing Scheduled
                        </p>
                      </div>
                    )}
                    {caseItem.documents.length > 0 && (
                      <div className="relative">
                        <span className="absolute -left-6 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-purple-500 text-[10px] text-white">
                          📄
                        </span>
                        <p className="text-[11px] text-slate-400">
                          {caseItem.documents[0].uploadedAt}
                        </p>
                        <p className="text-xs font-bold text-[#14243B]">
                          Document Uploaded
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Col 3: Quick Actions */}
                <div className="lg:col-span-3 rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                  <h3 className="text-sm font-bold text-[#14243B]">
                    ⚡ Quick Actions
                  </h3>
                  <div className="grid grid-cols-4 lg:grid-cols-2 gap-2">
                    <button
                      onClick={() => setActiveTab("Hearings")}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-semibold text-[#14243B] hover:bg-slate-100"
                    >
                      <span className="text-base">📅</span>
                      <span>Add Hearing</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("Documents")}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-semibold text-[#14243B] hover:bg-slate-100"
                    >
                      <span className="text-base">☁️</span>
                      <span>Upload Doc</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("Billing")}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-semibold text-[#14243B] hover:bg-slate-100"
                    >
                      <span className="text-base">🧾</span>
                      <span>Billing</span>
                    </button>
                    <button
                      onClick={() => setActiveTab("Parties")}
                      className="flex flex-col items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] font-semibold text-[#14243B] hover:bg-slate-100"
                    >
                      <span className="text-base">⚖️</span>
                      <span>Parties</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PARTIES TAB */}
          {activeTab === "Parties" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400 mb-2">
                  Client / Petitioner
                </p>
                <p className="text-base font-bold text-[#14243B]">
                  {caseItem.clientName}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  📞 {caseItem.clientPhone}
                </p>
                <p className="text-sm text-slate-600">
                  ✉️ {caseItem.clientEmail}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400 mb-2">
                  Assigned Advocate
                </p>
                <p className="text-base font-bold text-[#14243B]">
                  {assignedAdvocate?.name}
                </p>
                <p className="text-sm text-slate-600 mt-1">
                  {assignedAdvocate?.role} • {assignedAdvocate?.specialization}
                </p>
                <p className="text-sm text-slate-600">
                  Bar ID: {assignedAdvocate?.barCouncilId}
                </p>
              </div>
            </div>
          )}

          {/* HEARINGS TAB */}
          {activeTab === "Hearings" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddHearing}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
              >
                <h3 className="text-sm font-semibold text-[#14243B]">
                  Log Hearing Outcome &amp; Next Hearing Date
                </h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      Hearing Date
                    </label>
                    <input
                      type="date"
                      value={newHearingDate}
                      onChange={(e) => setNewHearingDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      Time
                    </label>
                    <input
                      type="text"
                      value={newHearingTime}
                      onChange={(e) => setNewHearingTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-600 mb-1">
                      Next Hearing Date
                    </label>
                    <input
                      type="date"
                      value={nextDate}
                      onChange={(e) => setNextDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-slate-600 mb-1">
                    What Happened on Hearing *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={whatHappened}
                    onChange={(e) => setWhatHappened(e.target.value)}
                    placeholder="Record court proceedings, judge remarks, or adjournment reason..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex flex-col sm:flex-row gap-3 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-xs text-slate-600 mb-1">
                      Required Documents for Next Hearing (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={requiredDocs}
                      onChange={(e) => setRequiredDocs(e.target.value)}
                      placeholder="e.g. Certified Order Copy, Witness List"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14243B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3556] whitespace-nowrap"
                  >
                    <PlusIcon className="w-4 h-4" />
                    Save Hearing
                  </button>
                </div>
              </form>

              <div className="space-y-4">
                {caseItem.hearings.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                  >
                    {/* Top Row: Case Title + Status Pill */}
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-bold text-[#14243B]">
                          {caseItem.title}
                        </h4>
                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span>🏛️ {h.court}</span>
                          <span>•</span>
                          <span>
                            📅 {h.date} ({h.time})
                          </span>
                          <span>•</span>
                          <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                            {caseItem.caseNumber}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                          h.status === "Completed"
                            ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                            : h.status === "Adjourned"
                            ? "border-amber-300 bg-amber-50 text-amber-700"
                            : "border-blue-300 bg-blue-50 text-blue-700"
                        }`}
                      >
                        {h.status}
                      </span>
                    </div>

                    {/* Blue-accented Proceedings / Headnote Box */}
                    <div className="rounded-xl border border-blue-100 border-l-4 border-l-[#3B82F6] bg-[#F4F8FF] p-4 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB]">
                          ⚖️ Hearing Proceedings
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {caseItem.acts.slice(0, 2).map((act, i) => (
                            <span
                              key={i}
                              className="rounded-full bg-blue-100/80 px-2.5 py-0.5 text-[11px] font-medium text-[#1E40AF]"
                            >
                              {act}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-y-1.5 sm:gap-y-2 text-xs sm:text-sm">
                        <span className="font-semibold uppercase text-[#2563EB]">
                          Outcome:
                        </span>
                        <span className="font-medium text-slate-800">
                          {h.whatHappened}
                        </span>

                        {h.nextHearingDate && (
                          <>
                            <span className="font-semibold uppercase text-[#2563EB]">
                              Next Date:
                            </span>
                            <span className="font-semibold text-[#14243B]">
                              {h.nextHearingDate}
                            </span>
                          </>
                        )}

                        {h.requiredDocuments.length > 0 && (
                          <>
                            <span className="font-semibold uppercase text-[#2563EB]">
                              Required:
                            </span>
                            <span className="text-slate-700">
                              {h.requiredDocuments.join(", ")}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Bottom Tags */}
                    {h.requiredDocuments.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {h.requiredDocuments.map((doc, idx) => (
                          <span
                            key={idx}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {doc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* DOCUMENTS TAB */}
          {activeTab === "Documents" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#14243B]">
                  Case Documents ({caseItem.documents.length})
                </h3>
                <div className="flex items-center gap-2">
                  <select
                    value={docCategory}
                    onChange={(e) =>
                      setDocCategory(
                        e.target.value as LegalDocument["category"]
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    <option value="Court Order">Court Order</option>
                    <option value="Vakalatnama">Vakalatnama</option>
                    <option value="Affidavit">Affidavit</option>
                    <option value="Evidence / Exhibit">Evidence / Exhibit</option>
                    <option value="Plaint / Petition">Plaint / Petition</option>
                    <option value="Other">Other</option>
                  </select>
                  <label className="cursor-pointer rounded-lg bg-[#B89B72] px-3 py-1.5 text-xs font-semibold text-[#14243B] hover:bg-[#a68960]">
                    + Upload File
                    <input
                      type="file"
                      multiple
                      onChange={handleUploadDoc}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {caseItem.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-800">
                        📄 {doc.fileName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {doc.category} • {doc.fileSize} • {doc.uploadedAt}
                      </p>
                    </div>
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      {doc.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BILLING TAB */}
          {activeTab === "Billing" && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Agreed Legal Fee</p>
                  <p className="text-xl font-bold text-[#14243B] mt-1">
                    ₹{caseItem.feeAmount.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Paid Amount</p>
                  <p className="text-xl font-bold text-emerald-600 mt-1">
                    ₹{caseItem.paidAmount.toLocaleString("en-IN")}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <p className="text-xs text-slate-500">Outstanding Balance</p>
                  <p className="text-xl font-bold text-amber-600 mt-1">
                    ₹
                    {Math.max(
                      0,
                      caseItem.feeAmount - caseItem.paidAmount
                    ).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Description</th>
                      <th className="px-4 py-3">Mode</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 text-slate-500">
                        {caseItem.filingDate}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#14243B]">
                        Initial Retainer &amp; Filing Fee
                      </td>
                      <td className="px-4 py-3 text-slate-600">UPI / NEFT</td>
                      <td className="px-4 py-3 font-semibold text-[#14243B]">
                        ₹
                        {Math.round(caseItem.paidAmount * 0.6).toLocaleString(
                          "en-IN"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Paid
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-slate-500">2026-11-20</td>
                      <td className="px-4 py-3 font-medium text-[#14243B]">
                        Hearing Appearance Fee
                      </td>
                      <td className="px-4 py-3 text-slate-600">Bank Transfer</td>
                      <td className="px-4 py-3 font-semibold text-[#14243B]">
                        ₹
                        {Math.round(caseItem.paidAmount * 0.4).toLocaleString(
                          "en-IN"
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          Paid
                        </span>
                      </td>
                    </tr>
                    {caseItem.feeAmount - caseItem.paidAmount > 0 && (
                      <tr>
                        <td className="px-4 py-3 text-slate-500">
                          {caseItem.nextHearingDate || "Upcoming"}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#14243B]">
                          Balance Hearing &amp; Documentation Fee
                        </td>
                        <td className="px-4 py-3 text-slate-600">—</td>
                        <td className="px-4 py-3 font-semibold text-amber-600">
                          ₹
                          {(
                            caseItem.feeAmount - caseItem.paidAmount
                          ).toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                            Pending
                          </span>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ACTIVITY TAB */}
          {activeTab === "Activity" && (
            <div className="space-y-2 text-sm text-slate-600">
              <p>• Case {caseItem.caseNumber} registered on {caseItem.filingDate}.</p>
              <p>• Assigned to {assignedAdvocate?.name} ({assignedAdvocate?.role}).</p>
              <p>• {caseItem.documents.length} document(s) uploaded to case vault.</p>
              <p>• {caseItem.hearings.length} hearing record(s) logged.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
