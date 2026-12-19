"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudUpload,
  Download,
  Eye,
  FileText,
  Filter,
  Folder,
  Home,
  Lightbulb,
  Maximize2,
  MoreHorizontal,
  Printer,
  RotateCw,
  Scale,
  Search,
  Send,
  X,
  XCircle,
  ZoomIn,
} from "lucide-react";
import { useCRM } from "../../context/CRMContext";
import {
  ClientDocumentItem,
  DocumentCategory,
  DocumentStatus,
  REFERENCE_CLIENT_FOLDERS,
} from "../documentsData";

function getFileTypeBadge(fileName: string) {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".pdf")) {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-500 text-[10px] font-bold text-white shadow-2xs">
        PDF
      </div>
    );
  }
  if (lower.endsWith(".doc") || lower.endsWith(".docx")) {
    return (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-[10px] font-bold text-white shadow-2xs">
        W
      </div>
    );
  }
  return (
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-white shadow-2xs">
      <FileText className="h-4 w-4" />
    </div>
  );
}

function getCategoryPill(category: DocumentCategory) {
  switch (category) {
    case "Agreement":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50/90 px-2.5 py-1 text-[11px] font-medium text-blue-700">
          <Home className="h-3 w-3 text-blue-600" />
          {category}
        </span>
      );
    case "Identity & KYC":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-100 bg-sky-50/90 px-2.5 py-1 text-[11px] font-medium text-sky-700">
          <Folder className="h-3 w-3 text-sky-600" />
          {category}
        </span>
      );
    case "Property Document":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/90 px-2.5 py-1 text-[11px] font-medium text-indigo-700">
          <Folder className="h-3 w-3 text-indigo-600" />
          {category}
        </span>
      );
    case "Court & Evidence":
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50/90 px-2.5 py-1 text-[11px] font-medium text-amber-800">
          <Scale className="h-3 w-3 text-amber-600" />
          {category}
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700">
          <FileText className="h-3 w-3 text-slate-500" />
          {category}
        </span>
      );
  }
}

function getStatusPill(status: DocumentStatus) {
  if (status === "Verified") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
        Verified
      </span>
    );
  }
  if (status === "Rejected") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
        <XCircle className="h-3.5 w-3.5 text-rose-500" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
      <Clock className="h-3.5 w-3.5 text-amber-600" />
      Pending Review
    </span>
  );
}

const ITEMS_PER_PAGE = 6;

export default function ClientDocumentsDetailPage() {
  const params = useParams<{ client: string }>();
  const { cases } = useCRM();

  const decodedClientName = useMemo(() => {
    try {
      return decodeURIComponent(params.client || "Rahul Sharma");
    } catch {
      return params.client || "Rahul Sharma";
    }
  }, [params.client]);

  const initialDocs: ClientDocumentItem[] = useMemo(() => {
    const matchedFolder = REFERENCE_CLIENT_FOLDERS.find(
      (f) => f.clientName.toLowerCase() === decodedClientName.toLowerCase()
    );
    if (matchedFolder) {
      return matchedFolder.documents;
    }

    const crmDocs: ClientDocumentItem[] = cases
      .filter(
        (c) => c.clientName.toLowerCase() === decodedClientName.toLowerCase()
      )
      .flatMap((c) =>
        c.documents.map((d) => ({
          id: d.id,
          fileName: d.fileName,
          clientName: d.clientName,
          category: "Court & Evidence" as DocumentCategory,
          receivedOn: d.uploadedAt,
          fileSize: d.fileSize,
          status:
            d.status === "Verified"
              ? ("Verified" as const)
              : ("Pending Review" as const),
          caseNumber: c.caseNumber,
          caseTitle: c.title,
        }))
      );

    return crmDocs.length > 0
      ? crmDocs
      : REFERENCE_CLIENT_FOLDERS[0].documents.map((d) => ({
          ...d,
          clientName: decodedClientName,
        }));
  }, [decodedClientName, cases]);

  const [documents, setDocuments] = useState<ClientDocumentItem[]>(initialDocs);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | DocumentStatus>(
    "All"
  );
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest" | "name">(
    "newest"
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewDocId, setPreviewDocId] = useState<string | null>(
    initialDocs[0]?.id ?? null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(
    null
  );
  const [isFullPreviewOpen, setIsFullPreviewOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [isTrackStatusOpen, setIsTrackStatusOpen] = useState(false);

  const [newFileName, setNewFileName] = useState("");
  const [newCategory, setNewCategory] = useState<DocumentCategory>("Agreement");
  const [requestDocName, setRequestDocName] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const filteredDocs = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const list = documents.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.clientName.toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === "All" || doc.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    if (sortOrder === "name") {
      return [...list].sort((a, b) => a.fileName.localeCompare(b.fileName));
    }
    if (sortOrder === "oldest") {
      return [...list].reverse();
    }
    return list;
  }, [documents, searchTerm, statusFilter, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDocs.length / ITEMS_PER_PAGE)
  );
  const paginatedDocs = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredDocs.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredDocs, currentPage]);

  const previewDoc = useMemo(() => {
    return (
      documents.find((d) => d.id === previewDocId) ??
      filteredDocs[0] ??
      documents[0] ??
      null
    );
  }, [documents, filteredDocs, previewDocId]);

  const allOnPageSelected =
    paginatedDocs.length > 0 &&
    paginatedDocs.every((d) => selectedIds.includes(d.id));

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) =>
        prev.filter((id) => !paginatedDocs.some((d) => d.id === id))
      );
    } else {
      const ids = paginatedDocs.map((d) => d.id);
      setSelectedIds((prev) => Array.from(new Set([...prev, ...ids])));
    }
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const updateDocStatus = (id: string, status: DocumentStatus) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status } : d))
    );
    setActiveActionMenuId(null);
    showToast(`Document marked as ${status}.`);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim()) return;
    const formatted = newFileName.trim().includes(".")
      ? newFileName.trim()
      : `${newFileName.trim().replace(/\s+/g, "_")}.pdf`;

    const created: ClientDocumentItem = {
      id: `doc-${Date.now()}`,
      fileName: formatted,
      clientName: decodedClientName,
      category: newCategory,
      receivedOn: "19 Dec 2026",
      fileSize: "1.4 MB",
      status: "Pending Review",
      caseNumber: "CASE NO. 1234 / 2025",
      caseTitle: `${decodedClientName} Matter`,
    };
    setDocuments((prev) => [created, ...prev]);
    setPreviewDocId(created.id);
    setNewFileName("");
    setIsUploadOpen(false);
    setCurrentPage(1);
    showToast(`${formatted} uploaded.`);
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestDocName.trim()) return;
    setRequestDocName("");
    setIsRequestOpen(false);
    showToast(`Request sent to ${decodedClientName}.`);
  };

  const verifiedCount = documents.filter((d) => d.status === "Verified").length;
  const pendingCount = documents.filter(
    (d) => d.status === "Pending Review"
  ).length;
  const rejectedCount = documents.filter((d) => d.status === "Rejected").length;

  return (
    <div className="space-y-4">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Breadcrumb Back Link */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <Link
            href="/documents"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-[#14243B] shadow-2xs backdrop-blur-xl transition hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Client Documents
          </Link>
          <span>/</span>
          <span className="font-semibold text-[#14243B]">
            {decodedClientName}
          </span>
        </div>
      </div>

      {/* Main Split View: Documents Table (Left) + Document Preview (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Documents Table */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 shadow-xs backdrop-blur-2xl lg:col-span-8">
          <div>
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14243B] text-white">
                  <FileText className="h-4 w-4" />
                </div>
                <h1 className="text-base font-bold text-[#14243B]">
                  Documents
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/85 px-3 py-1.5 text-xs">
                  <Search className="h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setCurrentPage(1);
                    }}
                    placeholder="Search files..."
                    className="w-36 bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
                  />
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() =>
                      setStatusFilter((prev) =>
                        prev === "All"
                          ? "Verified"
                          : prev === "Verified"
                            ? "Pending Review"
                            : prev === "Pending Review"
                              ? "Rejected"
                              : "All"
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#14243B] hover:bg-white"
                  >
                    <Filter className="h-3.5 w-3.5 text-slate-500" />
                    {statusFilter === "All" ? "Filter" : statusFilter}
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSortOrder((prev) =>
                      prev === "newest"
                        ? "oldest"
                        : prev === "oldest"
                          ? "name"
                          : "newest"
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/85 px-3.5 py-1.5 text-xs font-medium text-[#14243B] hover:bg-white"
                >
                  {sortOrder === "newest"
                    ? "Newest First"
                    : sortOrder === "oldest"
                      ? "Oldest First"
                      : "Name A-Z"}
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/70 bg-slate-50/50 text-[11px] font-semibold text-slate-500">
                  <tr>
                    <th className="w-10 px-4 py-3">
                      <input
                        type="checkbox"
                        checked={allOnPageSelected}
                        onChange={toggleSelectAll}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-[#14243B]"
                      />
                    </th>
                    <th className="px-3 py-3">File Name</th>
                    <th className="px-3 py-3">Client Name</th>
                    <th className="px-3 py-3">Category</th>
                    <th className="px-3 py-3">Received On ↓</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedDocs.map((doc) => {
                    const isActive = previewDoc?.id === doc.id;
                    return (
                      <tr
                        key={doc.id}
                        onClick={() => {
                          setPreviewDocId(doc.id);
                          setZoom(100);
                          setRotation(0);
                        }}
                        className={`cursor-pointer transition ${
                          isActive
                            ? "bg-amber-50/50"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        <td
                          className="px-4 py-3"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(doc.id)}
                            onChange={() => toggleRow(doc.id)}
                            className="h-3.5 w-3.5 rounded border-slate-300 accent-[#14243B]"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2.5">
                            {getFileTypeBadge(doc.fileName)}
                            <span className="font-semibold text-[#14243B]">
                              {doc.fileName}
                            </span>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                          {doc.clientName}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {getCategoryPill(doc.category)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-700">
                          {doc.receivedOn}
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          {getStatusPill(doc.status)}
                        </td>
                        <td
                          className="relative whitespace-nowrap px-4 py-3 text-right"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-1.5 text-slate-500">
                            <button
                              type="button"
                              title="Preview"
                              onClick={() => setPreviewDocId(doc.id)}
                              className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-[#14243B]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Download"
                              onClick={() =>
                                showToast(`Downloading ${doc.fileName}`)
                              }
                              className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-[#14243B]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="More actions"
                              onClick={() =>
                                setActiveActionMenuId((prev) =>
                                  prev === doc.id ? null : doc.id
                                )
                              }
                              className="rounded-lg p-1.5 hover:bg-slate-100 hover:text-[#14243B]"
                            >
                              <MoreHorizontal className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          {activeActionMenuId === doc.id && (
                            <div className="absolute right-4 z-20 mt-1 w-36 rounded-xl border border-slate-200 bg-white p-1 text-left shadow-lg">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDocStatus(doc.id, "Verified")
                                }
                                className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                              >
                                Mark Verified
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDocStatus(doc.id, "Pending Review")
                                }
                                className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-amber-700 hover:bg-amber-50"
                              >
                                Mark Pending
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDocStatus(doc.id, "Rejected")
                                }
                                className="block w-full rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50"
                              >
                                Mark Rejected
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {paginatedDocs.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-6 py-10 text-center text-xs text-slate-500"
                      >
                        No documents match your filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/70 px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing {filteredDocs.length === 0 ? 0 : (currentPage - 1) * ITEMS_PER_PAGE + 1}
              –
              {Math.min(currentPage * ITEMS_PER_PAGE, filteredDocs.length)} of{" "}
              {filteredDocs.length} files
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                (page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold transition ${
                      currentPage === page
                        ? "bg-[#D9911A] text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    {page}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Document Preview Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-xs backdrop-blur-2xl lg:col-span-4">
          <div>
            {/* Preview Header */}
            <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#14243B]" />
                <h2 className="text-sm font-bold text-[#14243B]">
                  Document Preview
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsFullPreviewOpen(true)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Expand preview"
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>

            {/* Preview Toolbar */}
            <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setZoom(100);
                  setRotation(0);
                }}
                title="Reset view"
                className="rounded p-1 hover:bg-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              <div className="flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5 text-slate-400" />
                <select
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-[#14243B] outline-none"
                >
                  <option value={80}>80%</option>
                  <option value={100}>100%</option>
                  <option value={120}>120%</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  title="Rotate"
                  className="rounded p-1 hover:bg-white"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  title="Print"
                  className="rounded p-1 hover:bg-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsFullPreviewOpen(true)}
                  title="Full screen"
                  className="rounded p-1 hover:bg-white"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Legal Document Canvas */}
            <div className="mt-3 flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-slate-200/80 bg-slate-100/70 p-4">
              {previewDoc ? (
                <div
                  className="w-full rounded-lg border border-slate-200 bg-white p-5 text-center shadow-xs transition-transform"
                  style={{
                    transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                  }}
                >
                  <div className="mx-auto mb-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-amber-50 text-[#D9911A]">
                    <Scale className="h-5 w-5" />
                  </div>
                  <p className="text-[11px] font-bold tracking-wide text-[#14243B] uppercase">
                    IN THE COURT OF CIVIL JUDGE
                  </p>
                  <p className="text-[11px] font-semibold text-slate-700 uppercase">
                    PUNE, MAHARASHTRA
                  </p>
                  <p className="mt-2 text-[10px] font-bold text-[#14243B]">
                    {previewDoc.caseNumber || "CASE NO. 1234 / 2025"}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-left text-[10px] text-slate-700">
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
                        {previewDoc.caseTitle || "Respondent Party"}
                      </span>
                      <span className="text-slate-400">... Defendant</span>
                    </div>
                  </div>

                  <p className="mt-3 truncate text-[10px] font-medium text-slate-400">
                    {previewDoc.fileName}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-slate-400">
                  Select a document to preview
                </p>
              )}
            </div>
          </div>

          {/* Preview Footer Buttons */}
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={!previewDoc}
              onClick={() =>
                previewDoc && showToast(`Downloading ${previewDoc.fileName}`)
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#14243B] shadow-2xs hover:bg-slate-50 disabled:opacity-50"
            >
              <Download className="h-3.5 w-3.5" />
              Download
            </button>
            <button
              type="button"
              disabled={!previewDoc}
              onClick={() => setIsFullPreviewOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#D9911A] to-[#C27B0E] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-105 disabled:opacity-50"
            >
              View Full Document
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Quick Actions Bar */}
      <div className="grid grid-cols-1 divide-y divide-slate-200/70 rounded-2xl border border-slate-200/80 bg-white/75 shadow-xs backdrop-blur-2xl sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        <div className="flex items-center gap-3 px-5 py-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#14243B]">Quick Actions</div>
            <div className="text-xs text-slate-500">Get things done faster</div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsUploadOpen(true)}
          className="flex items-center gap-3 px-5 py-3.5 text-left transition hover:bg-white/70"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100/80 text-[#14243B]">
            <CloudUpload className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#14243B]">
              Upload Documents
            </div>
            <div className="text-xs text-slate-500">
              Add files from your device
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsRequestOpen(true)}
          className="flex items-center gap-3 px-5 py-3.5 text-left transition hover:bg-white/70"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100/80 text-[#14243B]">
            <Send className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#14243B]">
              Request from Client
            </div>
            <div className="text-xs text-slate-500">
              Ask for missing documents
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setIsTrackStatusOpen(true)}
          className="flex items-center gap-3 px-5 py-3.5 text-left transition hover:bg-white/70"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100/80 text-[#14243B]">
            <BarChart3 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#14243B]">Track Status</div>
            <div className="text-xs text-slate-500">
              View progress of documents
            </div>
          </div>
        </button>
      </div>

      {/* Full Document Preview Modal */}
      {isFullPreviewOpen && previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-[#14243B]">
                  {previewDoc.fileName}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewDoc.clientName} • {previewDoc.category} •{" "}
                  {previewDoc.fileSize}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsFullPreviewOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-8 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#D9911A]">
                <Scale className="h-6 w-6" />
              </div>
              <p className="text-sm font-bold text-[#14243B] uppercase">
                IN THE COURT OF CIVIL JUDGE, PUNE, MAHARASHTRA
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-600">
                {previewDoc.caseNumber || "CASE NO. 1234 / 2025"}
              </p>
              <div className="mx-auto mt-6 max-w-md space-y-3 border-t border-slate-200 pt-4 text-left text-xs text-slate-700">
                <div className="flex justify-between">
                  <span className="font-semibold">{previewDoc.clientName}</span>
                  <span className="text-slate-400">... Plaintiff</span>
                </div>
                <div className="text-center font-bold text-[#14243B]">
                  Versus
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">
                    {previewDoc.caseTitle || "Respondent Party"}
                  </span>
                  <span className="text-slate-400">... Defendant</span>
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => showToast(`Downloading ${previewDoc.fileName}`)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9911A] px-5 py-2 text-xs font-semibold text-white hover:brightness-105"
              >
                <Download className="h-3.5 w-3.5" />
                Download PDF
              </button>
              <button
                type="button"
                onClick={() => setIsFullPreviewOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUpload}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Upload Document for {decodedClientName}
              </h3>
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  File Name
                </label>
                <input
                  type="text"
                  required
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="e.g., Lease_Agreement_2026.pdf"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as DocumentCategory)
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                >
                  <option value="Agreement">Agreement</option>
                  <option value="Identity & KYC">Identity &amp; KYC</option>
                  <option value="Property Document">Property Document</option>
                  <option value="Court & Evidence">Court &amp; Evidence</option>
                  <option value="Vakalatnama">Vakalatnama</option>
                  <option value="Affidavit">Affidavit</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#D9911A] px-5 py-2 text-xs font-semibold text-white"
              >
                Upload
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Modal */}
      {isRequestOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRequestSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Request Document from {decodedClientName}
              </h3>
              <button
                type="button"
                onClick={() => setIsRequestOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Requested Document
                </label>
                <input
                  type="text"
                  required
                  value={requestDocName}
                  onChange={(e) => setRequestDocName(e.target.value)}
                  placeholder="e.g., Original Property Tax Receipt"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRequestOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#14243B] px-5 py-2 text-xs font-semibold text-white"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Track Status Modal */}
      {isTrackStatusOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Document Verification Progress
              </h3>
              <button
                type="button"
                onClick={() => setIsTrackStatusOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-3 text-emerald-800">
                <span className="font-semibold">Verified Documents</span>
                <span className="text-sm font-bold">{verifiedCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3 text-amber-800">
                <span className="font-semibold">Pending Review</span>
                <span className="text-sm font-bold">{pendingCount}</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-rose-50 px-4 py-3 text-rose-700">
                <span className="font-semibold">Rejected / Needs Re-upload</span>
                <span className="text-sm font-bold">{rejectedCount}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
