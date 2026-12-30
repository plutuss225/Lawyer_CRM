"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  FolderOpen,
  CloudUpload,
  Send,
  Users,
  Clock,
  CheckCircle2,
  Database,
  ChevronRight,
  Search,
  SlidersHorizontal,
  Calendar,
  Lightbulb,
  ArrowRight,
  Flame,
  FileText,
  Download,
  X,
  Check,
  Plus,
} from "lucide-react";
import { useCRM } from "../context/CRMContext";
import { useMember } from "../context/MemberContext";

type FilterTab =
  | "All Clients"
  | "Recent"
  | "This Month"
  | "Pending Review"
  | "Verified";

type SortMode = "recent" | "name" | "documents";

interface FolderDocument {
  id: string;
  name: string;
  fileName: string;
  category: string;
  fileSize: string;
  uploadedAt: string;
  status: "Verified" | "Pending Review";
}

interface ClientFolder {
  id: string;
  clientName: string;
  initials: string;
  documentCount: number;
  pendingCount: number;
  verifiedCount: number;
  updatedLabel: string;
  isRecent?: boolean;
  isThisMonth?: boolean;
  documents: FolderDocument[];
}

const REFERENCE_CLIENT_FOLDERS: ClientFolder[] = [
  {
    id: "folder-rs",
    clientName: "Rahul Sharma",
    initials: "RS",
    documentCount: 12,
    pendingCount: 2,
    verifiedCount: 10,
    updatedLabel: "Today, 10:45 AM",
    isRecent: true,
    isThisMonth: true,
    documents: [
      {
        id: "rs-1",
        name: "Signed Vakalatnama",
        fileName: "Rahul_Sharma_Vakalatnama.pdf",
        category: "Vakalatnama",
        fileSize: "480 KB",
        uploadedAt: "Today, 10:45 AM",
        status: "Verified",
      },
      {
        id: "rs-2",
        name: "Property Sale Deed",
        fileName: "Sale_Deed_Plot_42.pdf",
        category: "Contract / Agreement",
        fileSize: "2.1 MB",
        uploadedAt: "Today, 09:30 AM",
        status: "Pending Review",
      },
      {
        id: "rs-3",
        name: "Identity & KYC Proof",
        fileName: "Aadhaar_PAN_KYC.pdf",
        category: "Other",
        fileSize: "640 KB",
        uploadedAt: "16 Dec 2026",
        status: "Pending Review",
      },
    ],
  },
  {
    id: "folder-pm",
    clientName: "Priya Mehta",
    initials: "PM",
    documentCount: 8,
    pendingCount: 1,
    verifiedCount: 7,
    updatedLabel: "14 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "pm-1",
        name: "Affidavit of Evidence",
        fileName: "Priya_Mehta_Affidavit.pdf",
        category: "Affidavit",
        fileSize: "1.1 MB",
        uploadedAt: "14 Dec 2026",
        status: "Verified",
      },
      {
        id: "pm-2",
        name: "Bank Statement Exhibit",
        fileName: "Bank_Statement_Q3.pdf",
        category: "Evidence / Exhibit",
        fileSize: "1.8 MB",
        uploadedAt: "13 Dec 2026",
        status: "Pending Review",
      },
    ],
  },
  {
    id: "folder-ap",
    clientName: "Amit Patel",
    initials: "AP",
    documentCount: 10,
    pendingCount: 2,
    verifiedCount: 8,
    updatedLabel: "12 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ap-1",
        name: "Shareholder Agreement",
        fileName: "Patel_Shareholder_Agreement.pdf",
        category: "Contract / Agreement",
        fileSize: "3.2 MB",
        uploadedAt: "12 Dec 2026",
        status: "Verified",
      },
      {
        id: "ap-2",
        name: "Board Resolution",
        fileName: "Board_Resolution_2026.pdf",
        category: "Court Order",
        fileSize: "520 KB",
        uploadedAt: "11 Dec 2026",
        status: "Pending Review",
      },
    ],
  },
  {
    id: "folder-ng",
    clientName: "Neha Gupta",
    initials: "NG",
    documentCount: 6,
    pendingCount: 0,
    verifiedCount: 6,
    updatedLabel: "10 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ng-1",
        name: "Plaint Petition Copy",
        fileName: "Neha_Gupta_Plaint.pdf",
        category: "Plaint / Petition",
        fileSize: "1.4 MB",
        uploadedAt: "10 Dec 2026",
        status: "Verified",
      },
    ],
  },
  {
    id: "folder-vs",
    clientName: "Vikram Singh",
    initials: "VS",
    documentCount: 14,
    pendingCount: 3,
    verifiedCount: 11,
    updatedLabel: "08 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "vs-1",
        name: "FIR Certified Copy",
        fileName: "FIR_Copy_VS_2026.pdf",
        category: "FIR / Charge Sheet",
        fileSize: "2.8 MB",
        uploadedAt: "08 Dec 2026",
        status: "Verified",
      },
      {
        id: "vs-2",
        name: "Bail Surety Bond",
        fileName: "Surety_Bond_Draft.pdf",
        category: "Affidavit",
        fileSize: "760 KB",
        uploadedAt: "07 Dec 2026",
        status: "Pending Review",
      },
    ],
  },
  {
    id: "folder-ss",
    clientName: "Sneha Shah",
    initials: "SS",
    documentCount: 7,
    pendingCount: 1,
    verifiedCount: 6,
    updatedLabel: "05 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ss-1",
        name: "Mutual Consent Petition",
        fileName: "Sneha_Shah_Petition.pdf",
        category: "Plaint / Petition",
        fileSize: "1.5 MB",
        uploadedAt: "05 Dec 2026",
        status: "Verified",
      },
    ],
  },
  {
    id: "folder-mk",
    clientName: "Manish Kulkarni",
    initials: "MK",
    documentCount: 9,
    pendingCount: 2,
    verifiedCount: 7,
    updatedLabel: "02 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "mk-1",
        name: "Logistics Service Contract",
        fileName: "Kulkarni_Service_Contract.pdf",
        category: "Contract / Agreement",
        fileSize: "2.0 MB",
        uploadedAt: "02 Dec 2026",
        status: "Verified",
      },
    ],
  },
  {
    id: "folder-dp",
    clientName: "Deepak Patil",
    initials: "DP",
    documentCount: 11,
    pendingCount: 1,
    verifiedCount: 10,
    updatedLabel: "29 Nov 2026",
    isThisMonth: false,
    documents: [
      {
        id: "dp-1",
        name: "Title Search Report",
        fileName: "Deepak_Patil_Title_Report.pdf",
        category: "Evidence / Exhibit",
        fileSize: "4.1 MB",
        uploadedAt: "29 Nov 2026",
        status: "Verified",
      },
    ],
  },
  {
    id: "folder-sp",
    clientName: "Sonal Prakash",
    initials: "SP",
    documentCount: 5,
    pendingCount: 0,
    verifiedCount: 5,
    updatedLabel: "27 Nov 2026",
    isThisMonth: false,
    documents: [
      {
        id: "sp-1",
        name: "Power of Attorney",
        fileName: "Sonal_Prakash_POA.pdf",
        category: "Vakalatnama",
        fileSize: "890 KB",
        uploadedAt: "27 Nov 2026",
        status: "Verified",
      },
    ],
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function FolderBadgeIcon({ initials }: { initials: string }) {
  return (
    <div className="relative flex h-14 w-16 shrink-0 items-center justify-center">
      {/* Folder back tab */}
      <div className="absolute top-0.5 left-0 h-3.5 w-7 rounded-t-md bg-[#D99B26]" />
      {/* Folder body */}
      <div className="relative mt-2 flex h-11 w-16 items-center justify-center rounded-xl bg-gradient-to-br from-[#F4B942] to-[#D48C17] shadow-xs">
        <span className="rounded-md bg-white/95 px-2 py-0.5 text-xs font-bold tracking-tight text-[#14243B] shadow-2xs">
          {initials}
        </span>
      </div>
    </div>
  );
}

export default function DocumentsPage() {
  const { cases, searchQuery } = useCRM();
  const { currentEmployee, documents: memberDocuments } = useMember();

  const [activeTab, setActiveTab] = useState<FilterTab>("All Clients");
  const [folderSearch, setFolderSearch] = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("recent");
  const [customFolders, setCustomFolders] = useState<ClientFolder[]>(
    REFERENCE_CLIENT_FOLDERS
  );
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isActivityOpen, setIsActivityOpen] = useState(false);

  // Upload form state
  const [uploadClientId, setUploadClientId] = useState(
    REFERENCE_CLIENT_FOLDERS[0].id
  );
  const [uploadDocName, setUploadDocName] = useState("");
  const [uploadCategory, setUploadCategory] = useState("Vakalatnama");

  // Request form state
  const [requestClientName, setRequestClientName] = useState("Rahul Sharma");
  const [requestDocTitle, setRequestDocTitle] = useState("");
  const [requestNote, setRequestNote] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Merge CRM case documents with client folders so live CRM data is also accessible
  const allFolders = useMemo(() => {
    const merged = [...customFolders];
    const existingNames = new Set(
      merged.map((f) => f.clientName.trim().toLowerCase())
    );

    cases.forEach((c) => {
      const key = c.clientName.trim().toLowerCase();
      if (!existingNames.has(key)) {
        existingNames.add(key);
        const docs: FolderDocument[] = c.documents.map((d) => ({
          id: d.id,
          name: d.name,
          fileName: d.fileName,
          category: d.category,
          fileSize: d.fileSize,
          uploadedAt: d.uploadedAt,
          status: d.status === "Verified" ? "Verified" : "Pending Review",
        }));
        const pendingCount = docs.filter(
          (d) => d.status === "Pending Review"
        ).length;
        merged.push({
          id: `crm-${c.id}`,
          clientName: c.clientName,
          initials: getInitials(c.clientName),
          documentCount: docs.length,
          pendingCount,
          verifiedCount: docs.length - pendingCount,
          updatedLabel: docs[0]?.uploadedAt || c.filingDate,
          isThisMonth: true,
          documents: docs,
        });
      }
    });

    if (currentEmployee.isAdmin) return merged;

    const allowedClientNames = new Set<string>();
    memberDocuments
      .filter((d) => d.assignedToId === currentEmployee.id)
      .forEach((d) => allowedClientNames.add(d.clientName.trim().toLowerCase()));
    cases
      .filter((c) => c.assignedCourtMemberId === currentEmployee.id)
      .forEach((c) => allowedClientNames.add(c.clientName.trim().toLowerCase()));

    return merged.filter((f) =>
      allowedClientNames.has(f.clientName.trim().toLowerCase())
    );
  }, [customFolders, cases, currentEmployee, memberDocuments]);

  const totalPending = useMemo(
    () => allFolders.reduce((sum, f) => sum + f.pendingCount, 0),
    [allFolders]
  );

  const totalVerified = useMemo(
    () => allFolders.reduce((sum, f) => sum + f.verifiedCount, 0),
    [allFolders]
  );

  const filteredFolders = useMemo(() => {
    const q = (folderSearch || searchQuery).trim().toLowerCase();

    const list = allFolders.filter((folder) => {
      const matchesSearch =
        !q ||
        folder.clientName.toLowerCase().includes(q) ||
        folder.initials.toLowerCase().includes(q);

      if (!matchesSearch) return false;

      if (activeTab === "Recent") return Boolean(folder.isRecent);
      if (activeTab === "This Month") return Boolean(folder.isThisMonth);
      if (activeTab === "Pending Review") return folder.pendingCount > 0;
      if (activeTab === "Verified")
        return folder.pendingCount === 0 && folder.verifiedCount > 0;
      return true;
    });

    if (sortMode === "name") {
      return [...list].sort((a, b) => a.clientName.localeCompare(b.clientName));
    }
    if (sortMode === "documents") {
      return [...list].sort((a, b) => b.documentCount - a.documentCount);
    }
    return list;
  }, [allFolders, folderSearch, searchQuery, activeTab, sortMode]);

  const selectedFolder = useMemo(
    () => allFolders.find((f) => f.id === selectedFolderId) ?? null,
    [allFolders, selectedFolderId]
  );

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadDocName.trim()) return;

    const newDoc: FolderDocument = {
      id: `doc-${Date.now()}`,
      name: uploadDocName.trim(),
      fileName: `${uploadDocName.trim().replace(/\s+/g, "_")}.pdf`,
      category: uploadCategory,
      fileSize: "1.2 MB",
      uploadedAt: "Just now",
      status: "Pending Review",
    };

    setCustomFolders((prev) =>
      prev.map((folder) =>
        folder.id === uploadClientId
          ? {
              ...folder,
              documentCount: folder.documentCount + 1,
              pendingCount: folder.pendingCount + 1,
              updatedLabel: "Today, Just now",
              isRecent: true,
              documents: [newDoc, ...folder.documents],
            }
          : folder
      )
    );

    setUploadDocName("");
    setIsUploadModalOpen(false);
    showToast("Document uploaded to client folder.");
  };

  const handleVerifyDocument = (folderId: string, docId: string) => {
    setCustomFolders((prev) =>
      prev.map((folder) => {
        if (folder.id !== folderId) return folder;
        const updatedDocs = folder.documents.map((d) =>
          d.id === docId ? { ...d, status: "Verified" as const } : d
        );
        return {
          ...folder,
          pendingCount: Math.max(0, folder.pendingCount - 1),
          verifiedCount: folder.verifiedCount + 1,
          documents: updatedDocs,
        };
      })
    );
    showToast("Document marked as Verified.");
  };

  const handleRequestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestDocTitle.trim()) return;
    setRequestDocTitle("");
    setRequestNote("");
    setIsRequestModalOpen(false);
    showToast(`Document request sent to ${requestClientName}.`);
  };

  const cycleSortMode = () => {
    setSortMode((prev) =>
      prev === "recent" ? "name" : prev === "name" ? "documents" : "recent"
    );
  };

  const filterTabs: Array<{ id: FilterTab; label: string }> = [
    { id: "All Clients", label: `All Clients (${allFolders.length})` },
    { id: "Recent", label: "Recent" },
    { id: "This Month", label: "This Month" },
    { id: "Pending Review", label: "Pending Review" },
    { id: "Verified", label: "Verified" },
  ];

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMessage}
        </div>
      )}

      {/* Top Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E5A32E] to-[#C88212] text-white shadow-sm">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              Client Documents
            </h1>
            <p className="text-sm text-slate-500">
              Access and manage documents for all your clients
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsUploadModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D9911A] to-[#C27B0E] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
          >
            <CloudUpload className="h-4 w-4" />
            Upload Documents
          </button>
          <button
            type="button"
            onClick={() => setIsRequestModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200/90 bg-white/80 px-5 py-2.5 text-xs font-semibold text-[#14243B] shadow-2xs backdrop-blur-xl transition hover:bg-white"
          >
            <Send className="h-3.5 w-3.5 text-slate-600" />
            Request from Client
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setActiveTab("All Clients")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-blue-200 hover:bg-white/90"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold leading-tight text-[#14243B]">
                {allFolders.length}
              </div>
              <div className="text-xs font-medium text-slate-500">
                Total Clients
              </div>
            </div>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100/80 text-slate-500">
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Pending Review")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-amber-200 hover:bg-white/90"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold leading-tight text-[#14243B]">
                {totalPending}
              </div>
              <div className="text-xs font-medium text-slate-500">
                Pending Review
              </div>
            </div>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100/80 text-slate-500">
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("Verified")}
          className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-4 text-left shadow-xs backdrop-blur-2xl transition hover:border-emerald-200 hover:bg-white/90"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold leading-tight text-[#14243B]">
                {totalVerified}
              </div>
              <div className="text-xs font-medium text-slate-500">
                Verified Documents
              </div>
            </div>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100/80 text-slate-500">
            <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-xs backdrop-blur-2xl">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-purple-50 text-purple-600">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold leading-tight text-[#14243B]">
                2.4 GB
              </div>
              <div className="text-xs font-medium text-slate-500">
                Storage Used
              </div>
            </div>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100/80 text-slate-500">
            <ChevronRight className="h-4 w-4" />
          </span>
        </div>
      </div>

      {/* Filter Pills & Search Client Folder */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  isActive
                    ? "bg-[#14243B] text-white shadow-xs"
                    : "border border-slate-200/80 bg-white/75 text-slate-700 backdrop-blur-xl hover:bg-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex w-full items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs shadow-2xs backdrop-blur-xl sm:w-64">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="text"
              value={folderSearch}
              onChange={(e) => setFolderSearch(e.target.value)}
              placeholder="Search client folder..."
              className="w-full bg-transparent text-slate-700 outline-none placeholder:text-slate-400"
            />
            {folderSearch && (
              <button
                type="button"
                onClick={() => setFolderSearch("")}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={cycleSortMode}
            title={`Sort by: ${sortMode}`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white/80 text-slate-600 shadow-2xs backdrop-blur-xl transition hover:bg-white"
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Client Folders Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredFolders.map((folder) => {
          const isFeatured = Boolean(folder.isRecent);
          return (
            <Link
              key={folder.id}
              href={`/documents/${encodeURIComponent(folder.clientName)}`}
              className={`group relative flex items-center justify-between rounded-2xl border p-4 text-left backdrop-blur-2xl transition ${
                isFeatured
                  ? "border-amber-400/90 bg-amber-50/55 shadow-xs hover:bg-amber-50/80"
                  : "border-slate-200/80 bg-white/75 shadow-xs hover:border-amber-300 hover:bg-white/95"
              }`}
            >
              {isFeatured && (
                <span className="absolute top-2.5 right-3 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-100/90 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                  <Flame className="h-3 w-3 text-orange-500" />
                  Recent
                </span>
              )}

              <div className="flex min-w-0 items-center gap-3.5">
                <FolderBadgeIcon initials={folder.initials} />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#14243B]">
                    {folder.clientName}
                  </div>
                  <div className="mt-0.5 text-xs font-medium text-slate-500">
                    {folder.documentCount} Documents
                  </div>
                  <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Calendar className="h-3 w-3 shrink-0" />
                    <span className="truncate">
                      Updated: {folder.updatedLabel}
                    </span>
                  </div>
                </div>
              </div>

              <span className="ml-2 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100/80 text-slate-500 transition group-hover:bg-amber-100 group-hover:text-amber-700">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          );
        })}

        {filteredFolders.length === 0 && (
          <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white/75 p-10 text-center text-sm text-slate-500 backdrop-blur-xl">
            No client folders match your current search or filter.
          </div>
        )}
      </div>

      {/* Bottom Quick Access Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white/75 px-5 py-3.5 shadow-xs backdrop-blur-2xl sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Lightbulb className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#14243B]">Quick Access</div>
            <div className="text-xs text-slate-500">
              View your recent client documents and activities
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsActivityOpen(true)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14243B] transition hover:text-amber-700"
        >
          View Activity
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Selected Client Folder Modal */}
      {selectedFolder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <FolderBadgeIcon initials={selectedFolder.initials} />
                <div>
                  <h2 className="text-lg font-bold text-[#14243B]">
                    {selectedFolder.clientName}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedFolder.documentCount} Documents • Updated{" "}
                    {selectedFolder.updatedLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedFolderId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1">
              {selectedFolder.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/70 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#14243B]">
                        {doc.name}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {doc.category} • {doc.fileSize} • {doc.uploadedAt}
                      </div>
                    </div>
                  </div>

                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        doc.status === "Verified"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {doc.status}
                    </span>
                    {doc.status === "Pending Review" && (
                      <button
                        type="button"
                        onClick={() =>
                          handleVerifyDocument(selectedFolder.id, doc.id)
                        }
                        title="Mark as Verified"
                        className="rounded-lg border border-emerald-200 bg-white p-1.5 text-emerald-600 hover:bg-emerald-50"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => showToast(`Downloading ${doc.fileName}`)}
                      title="Download"
                      className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {selectedFolder.documents.length === 0 && (
                <p className="py-6 text-center text-xs text-slate-500">
                  No documents uploaded in this folder yet.
                </p>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => {
                  setUploadClientId(selectedFolder.id);
                  setSelectedFolderId(null);
                  setIsUploadModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D9911A] px-4 py-2 text-xs font-semibold text-white hover:brightness-105"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Document
              </button>
              <button
                type="button"
                onClick={() => setSelectedFolderId(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Documents Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUploadSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14243B]">
                Upload Documents
              </h2>
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Client Folder
                </label>
                <select
                  value={uploadClientId}
                  onChange={(e) => setUploadClientId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                >
                  {customFolders.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.clientName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  value={uploadDocName}
                  onChange={(e) => setUploadDocName(e.target.value)}
                  placeholder="e.g., Signed Affidavit"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Category
                </label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                >
                  <option value="Vakalatnama">Vakalatnama</option>
                  <option value="Plaint / Petition">Plaint / Petition</option>
                  <option value="Affidavit">Affidavit</option>
                  <option value="Evidence / Exhibit">Evidence / Exhibit</option>
                  <option value="Contract / Agreement">
                    Contract / Agreement
                  </option>
                  <option value="Court Order">Court Order</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#D9911A] px-5 py-2 text-xs font-semibold text-white hover:brightness-105"
              >
                Upload
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request from Client Modal */}
      {isRequestModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRequestSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14243B]">
                Request from Client
              </h2>
              <button
                type="button"
                onClick={() => setIsRequestModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Client
                </label>
                <select
                  value={requestClientName}
                  onChange={(e) => setRequestClientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                >
                  {allFolders.map((f) => (
                    <option key={f.id} value={f.clientName}>
                      {f.clientName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Requested Document
                </label>
                <input
                  type="text"
                  required
                  value={requestDocTitle}
                  onChange={(e) => setRequestDocTitle(e.target.value)}
                  placeholder="e.g., Certified Copy of Sale Deed"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Note for Client (optional)
                </label>
                <textarea
                  rows={3}
                  value={requestNote}
                  onChange={(e) => setRequestNote(e.target.value)}
                  placeholder="Please upload before next hearing..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRequestModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#14243B] px-5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Quick Access Activity Modal */}
      {isActivityOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-[#14243B]">
                Recent Document Activity
              </h2>
              <button
                type="button"
                onClick={() => setIsActivityOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              {allFolders.slice(0, 5).map((folder) => (
                <div
                  key={folder.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-800">
                      {folder.initials}
                    </span>
                    <div>
                      <span className="font-semibold text-[#14243B]">
                        {folder.clientName}
                      </span>{" "}
                      <span className="text-slate-500">
                        folder updated ({folder.documentCount} documents)
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {folder.updatedLabel}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
