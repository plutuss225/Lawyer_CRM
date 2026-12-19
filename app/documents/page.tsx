"use client";

import React, { useMemo, useState } from "react";
import {
  Folder,
  FileText,
  Image as ImageIcon,
  Database,
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  MoreHorizontal,
  X,
  Share2,
  Printer,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  FileSpreadsheet,
  Scale,
  FileSignature,
  Briefcase,
  CreditCard,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";

interface DisplayDocument {
  id: string;
  fileName: string;
  fileSize: string;
  category: string;
  filterGroup: "Court Filings" | "Agreements" | "Evidence" | "Billing";
  updatedDate: string;
  updatedTime: string;
  uploadedBy: string;
  avatarBg: string;
  caseTitle: string;
  clientName: string;
  caseNumber?: string;
}

const AVATAR_COLORS = [
  "bg-blue-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-purple-600",
  "bg-rose-600",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function mapCategoryToFilterGroup(
  category: string
): "Court Filings" | "Agreements" | "Evidence" | "Billing" {
  const c = category.toLowerCase();
  if (c.includes("agreement") || c.includes("contract") || c.includes("vakalat"))
    return "Agreements";
  if (c.includes("evidence") || c.includes("order") || c.includes("fir"))
    return "Evidence";
  if (c.includes("bill") || c.includes("invoice") || c.includes("fee"))
    return "Billing";
  return "Court Filings";
}

function getFileIcon(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600 border border-rose-100">
        <FileText className="h-4.5 w-4.5" />
      </div>
    );
  }
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
        <FileText className="h-4.5 w-4.5" />
      </div>
    );
  }
  if (
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    lower.endsWith(".png")
  ) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600 border border-amber-100">
        <ImageIcon className="h-4.5 w-4.5" />
      </div>
    );
  }
  if (lower.endsWith(".xls") || lower.endsWith(".xlsx") || lower.includes("schedule")) {
    return (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100">
        <FileSpreadsheet className="h-4.5 w-4.5" />
      </div>
    );
  }
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 border border-slate-200">
      <FileText className="h-4.5 w-4.5" />
    </div>
  );
}

function getCategoryBadgeStyle(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes("court") || lower.includes("filing") || lower.includes("plaint") || lower.includes("petition")) {
    return "bg-blue-50 text-blue-700 border-blue-100";
  }
  if (lower.includes("agreement") || lower.includes("vakalat")) {
    return "bg-emerald-50 text-emerald-700 border-emerald-100";
  }
  if (lower.includes("evidence") || lower.includes("order")) {
    return "bg-amber-50 text-amber-700 border-amber-100";
  }
  if (lower.includes("schedule")) {
    return "bg-purple-50 text-purple-700 border-purple-100";
  }
  return "bg-slate-100 text-slate-700 border-slate-200";
}

const FILTER_TABS: Array<{
  label: "All Documents" | "Court Filings" | "Agreements" | "Evidence" | "Billing";
  icon?: React.ReactNode;
}> = [
  { label: "All Documents" },
  { label: "Court Filings", icon: <Scale className="h-3.5 w-3.5 text-blue-600" /> },
  { label: "Agreements", icon: <FileSignature className="h-3.5 w-3.5 text-amber-600" /> },
  { label: "Evidence", icon: <Briefcase className="h-3.5 w-3.5 text-slate-600" /> },
  { label: "Billing", icon: <CreditCard className="h-3.5 w-3.5 text-emerald-600" /> },
];

export default function DocumentsPage() {
  const { cases, searchQuery } = useCRM();

  const [activeTab, setActiveTab] = useState<
    "All Documents" | "Court Filings" | "Agreements" | "Evidence" | "Billing"
  >("All Documents");
  const [localSearch, setLocalSearch] = useState("");
  const [showSearchInput, setShowSearchInput] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [currentPage, setCurrentPage] = useState(1);

  const allDocuments: DisplayDocument[] = useMemo(() => {
    const uploaders = [
      "Rahul Sharma",
      "Priya Mehta",
      "Amit Patel",
      "Neha Gupta",
      "Vikram Singh",
    ];
    const times = ["11:30 AM", "04:20 PM", "01:15 PM", "10:45 AM", "02:10 PM"];

    return cases
      .flatMap((c) => c.documents)
      .map((d, idx) => ({
        id: d.id,
        fileName: d.fileName,
        fileSize: d.fileSize,
        category: d.category,
        filterGroup: mapCategoryToFilterGroup(d.category),
        updatedDate: d.uploadedAt,
        updatedTime: times[idx % times.length],
        uploadedBy: uploaders[idx % uploaders.length],
        avatarBg: AVATAR_COLORS[idx % AVATAR_COLORS.length],
        caseTitle: d.caseTitle,
        clientName: d.clientName,
        caseNumber: `CASE NO. ${1234 + idx} / 2025`,
      }));
  }, [cases]);

  const filteredDocuments = useMemo(() => {
    const q = (localSearch || searchQuery).trim().toLowerCase();
    return allDocuments.filter((doc) => {
      const matchesTab =
        activeTab === "All Documents" || doc.filterGroup === activeTab;
      const matchesQuery =
        !q ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.caseTitle.toLowerCase().includes(q) ||
        doc.clientName.toLowerCase().includes(q) ||
        doc.uploadedBy.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [allDocuments, activeTab, localSearch, searchQuery]);

  const previewDoc = useMemo(() => {
    if (previewDocId) {
      return allDocuments.find((d) => d.id === previewDocId) ?? null;
    }
    return filteredDocuments[0] ?? null;
  }, [allDocuments, filteredDocuments, previewDocId]);

  const pdfCount = useMemo(
    () =>
      allDocuments.filter((d) => d.fileName.toLowerCase().endsWith(".pdf"))
        .length,
    [allDocuments]
  );

  const imageCount = useMemo(
    () =>
      allDocuments.filter((d) =>
        /\.(jpg|jpeg|png|webp)$/i.test(d.fileName)
      ).length,
    [allDocuments]
  );

  const allSelected =
    filteredDocuments.length > 0 &&
    filteredDocuments.every((d) => selectedIds.includes(d.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredDocuments.map((d) => d.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="space-y-5">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <Folder className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {allDocuments.length || 24}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Total Documents
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <FileText className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {pdfCount || 8}
            </div>
            <div className="text-xs font-medium text-slate-500">PDF Files</div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <ImageIcon className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {imageCount || 6}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Images &amp; Photos
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">1.2 GB</div>
            <div className="text-xs font-medium text-slate-500">Used</div>
          </div>
        </div>
      </div>

      {/* Filter Tabs & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = activeTab === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setActiveTab(tab.label)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-[#14243B] text-white shadow-xs"
                    : "border border-slate-200 bg-white/45 backdrop-blur-2xl text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {showSearchInput ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2.5 py-1.5 text-xs">
              <Search className="h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search documents..."
                className="w-36 bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  setLocalSearch("");
                  setShowSearchInput(false);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowSearchInput(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Search className="h-3.5 w-3.5 text-slate-500" />
              Search
            </button>
          )}

          <button
            type="button"
            onClick={() =>
              setActiveTab((prev) =>
                prev === "All Documents" ? "Court Filings" : "All Documents"
              )
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            Quick Filter
          </button>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Download Selected
          </button>

          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => setSelectedIds([])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white/45 backdrop-blur-2xl px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
        </div>
      </div>

      {/* Main Split View: Table + Document Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Documents Table */}
        <div
          className={`${
            previewDoc ? "lg:col-span-8" : "lg:col-span-12"
          } overflow-hidden rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-xs`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold text-slate-500">
                <tr>
                  <th className="px-4 py-3.5">Name</th>
                  <th className="px-3 py-3.5">Updated On</th>
                  <th className="px-3 py-3.5">Uploaded By</th>
                  <th className="px-4 py-3.5 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((doc) => {
                  const isSelected = selectedIds.includes(doc.id);
                  const isPreviewed = previewDoc?.id === doc.id;
                  return (
                    <tr
                      key={doc.id}
                      onClick={() => {
                        setPreviewDocId(doc.id);
                        setCurrentPage(1);
                      }}
                      className={`cursor-pointer transition ${
                        isPreviewed
                          ? "bg-blue-50/40"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {getFileIcon(doc.fileName)}
                          <div>
                            <div className="font-semibold text-[#14243B]">
                              {doc.fileName}
                            </div>
                            <span
                              className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium ${getCategoryBadgeStyle(
                                doc.category
                              )}`}
                            >
                              {doc.category}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <div className="text-xs font-medium text-slate-700">
                          {doc.updatedDate}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {doc.updatedTime}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3.5">
                        <div className="flex items-center gap-2">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white ${doc.avatarBg}`}
                          >
                            {getInitials(doc.uploadedBy)}
                          </span>
                          <span className="text-xs font-medium text-slate-700">
                            {doc.uploadedBy}
                          </span>
                        </div>
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setPreviewDocId(doc.id);
                              setCurrentPage(1);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5 text-slate-500" />
                            View
                          </button>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Download className="h-3.5 w-3.5 text-slate-500" />
                            Download
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {filteredDocuments.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      No documents match the current filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Document Preview Panel */}
        {previewDoc && (
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs lg:col-span-4">
            {/* Preview Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-[#14243B]">
                Document Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewDocId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Selected File Info */}
            <div className="mt-3 flex items-center gap-3">
              {getFileIcon(previewDoc.fileName)}
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-[#14243B]">
                  {previewDoc.fileName}
                </div>
                <div className="text-xs text-slate-400">
                  {previewDoc.fileSize}
                </div>
              </div>
            </div>

            {/* Preview Action Buttons */}
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Download className="h-3 w-3 text-slate-500" />
                Download
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Share2 className="h-3 w-3 text-slate-500" />
                Share
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Printer className="h-3 w-3 text-slate-500" />
                Print
              </button>
              <button
                type="button"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl px-2 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
              >
                <Maximize2 className="h-3 w-3 text-slate-500" />
                Full Screen
              </button>
            </div>

            {/* Document Page Canvas */}
            <div className="mt-3 flex-1 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div
                className="mx-auto rounded-lg border border-slate-200 bg-white/45 backdrop-blur-2xl p-5 text-center shadow-xs transition-transform"
                style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center" }}
              >
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-[#14243B]">
                  <Scale className="h-5 w-5" />
                </div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#14243B]">
                  IN THE COURT OF CIVIL JUDGE
                </p>
                <p className="text-[11px] font-semibold uppercase text-slate-700">
                  PUNE, MAHARASHTRA
                </p>
                <p className="mt-2 text-[10px] font-bold text-[#14243B]">
                  {previewDoc.caseNumber}
                </p>

                <div className="mt-4 space-y-2 text-left text-[10px] text-slate-700">
                  <div className="flex justify-between">
                    <span className="font-semibold">
                      {previewDoc.clientName}
                    </span>
                    <span className="text-slate-400">... Plaintiff</span>
                  </div>
                  <div className="text-center font-bold text-[#14243B]">
                    Versus
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold">
                      {previewDoc.caseTitle}
                    </span>
                    <span className="text-slate-400">... Defendant</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Preview Footer Controls */}
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(70, z - 10))}
                  className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-10 text-center font-medium">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(130, z + 10))}
                  className="rounded border border-slate-200 p-1 hover:bg-slate-50"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>

              <span className="font-medium text-slate-500">
                Page {currentPage} of 4
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded border border-slate-200 p-1 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage((p) => Math.min(4, p + 1))}
                  disabled={currentPage === 4}
                  className="rounded border border-slate-200 p-1 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
