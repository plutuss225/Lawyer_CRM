"use client";

import React, { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useMember } from "../context/MemberContext";
import EmployeeApprovalsView from "../components/member/EmployeeApprovalsView";
import {
  Check,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Calendar,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  ListFilter,
  Search,
  Gavel,
  IndianRupee,
  FileCheck2,
  ArrowRight,
  X,
  MessageSquare,
  Eye,
  Paperclip,
} from "lucide-react";

type ApprovalStatus = "Pending" | "Approved" | "Rejected";
type TabFilter = "Pending" | "Approved" | "Rejected" | "All";
type DateRangeOption = "Last 30 Days" | "Last 7 Days" | "Today" | "All Time";

type RequestCategory =
  | "Case Document Approval"
  | "Appointment Approval"
  | "Case Filing Approval"
  | "Expense Approval"
  | "Document Approval";

interface VisitorDocument {
  id: string;
  name: string;
  docType: string;
  size: string;
  uploadedBy: string;
  uploadedAt: string;
  previewUrl?: string;
}

interface ApprovalRequest {
  id: string;
  requestType: RequestCategory;
  subtitle: string;
  detailLine1: string;
  detailLine2?: string;
  requestedBy: string;
  requesterRole: string;
  requestedDate: string;
  requestedTime: string;
  status: ApprovalStatus;
  awaitingMyAction: boolean;
  notes: string;
  reviewerRemark?: string;
  uploadedDocuments: VisitorDocument[];
  pendingDocuments?: string[];
}

const INITIAL_APPROVALS: ApprovalRequest[] = [
  {
    id: "apr-1",
    requestType: "Case Document Approval",
    subtitle: "Affidavit for Case No. 245/2026",
    detailLine1: "File: Affidavit_P.pdf",
    detailLine2: "3 documents uploaded",
    requestedBy: "Adv. Sneha Patil",
    requesterRole: "Associate",
    requestedDate: "18 Dec 2026",
    requestedTime: "04:30 PM",
    status: "Pending",
    awaitingMyAction: true,
    notes:
      "Sworn affidavit verified against client KYC records. Ready for partner sign-off before court filing.",
    uploadedDocuments: [
      {
        id: "vd-1",
        name: "Affidavit_P.pdf",
        docType: "Signed Affidavit",
        size: "1.2 MB",
        uploadedBy: "Visitor (Rohan Mehta)",
        uploadedAt: "18 Dec 2026, 04:15 PM",
      },
      {
        id: "vd-2",
        name: "Aadhaar_PAN_Rohan.pdf",
        docType: "ID Proof (Aadhaar / PAN)",
        size: "840 KB",
        uploadedBy: "Visitor (Rohan Mehta)",
        uploadedAt: "18 Dec 2026, 04:16 PM",
      },
      {
        id: "vd-3",
        name: "Electricity_Bill_Address.pdf",
        docType: "Address Proof",
        size: "620 KB",
        uploadedBy: "Visitor (Rohan Mehta)",
        uploadedAt: "18 Dec 2026, 04:18 PM",
      },
    ],
    pendingDocuments: [
      "Passport Size Photos (2 copies)",
      "Supporting Witness Statement",
    ],
  },
  {
    id: "apr-2",
    requestType: "Appointment Approval",
    subtitle: "Client Meeting - 19 Dec 2026",
    detailLine1: "Client: Mr. Rohan Mehta",
    detailLine2: "2 documents uploaded",
    requestedBy: "Adv. Amit Sharma",
    requesterRole: "Partner",
    requestedDate: "18 Dec 2026",
    requestedTime: "03:15 PM",
    status: "Pending",
    awaitingMyAction: true,
    notes:
      "Conference room consultation requested for property title dispute settlement review.",
    uploadedDocuments: [
      {
        id: "vd-4",
        name: "Property_Title_Deed.pdf",
        docType: "Title Deed",
        size: "2.4 MB",
        uploadedBy: "Visitor (Mr. Rohan Mehta)",
        uploadedAt: "18 Dec 2026, 02:55 PM",
      },
      {
        id: "vd-5",
        name: "7_12_Extract_Kothrud.pdf",
        docType: "7/12 Extract",
        size: "1.1 MB",
        uploadedBy: "Visitor (Mr. Rohan Mehta)",
        uploadedAt: "18 Dec 2026, 02:58 PM",
      },
    ],
    pendingDocuments: ["Encumbrance Certificate", "Society NOC"],
  },
  {
    id: "apr-3",
    requestType: "Case Filing Approval",
    subtitle: "Filing in High Court",
    detailLine1: "Case No: WP-1234/2026",
    detailLine2: "2 documents uploaded",
    requestedBy: "Adv. Pooja Nair",
    requesterRole: "Associate",
    requestedDate: "17 Dec 2026",
    requestedTime: "06:20 PM",
    status: "Pending",
    awaitingMyAction: false,
    notes:
      "Final writ petition bundle compiled with annexures A–F and court fee challan.",
    uploadedDocuments: [
      {
        id: "vd-6",
        name: "Writ_Petition_WP1234.pdf",
        docType: "Petition Bundle",
        size: "3.8 MB",
        uploadedBy: "Visitor (Client Rep)",
        uploadedAt: "17 Dec 2026, 06:00 PM",
      },
      {
        id: "vd-7",
        name: "Court_Fee_Challan.pdf",
        docType: "Fee Receipt",
        size: "410 KB",
        uploadedBy: "Visitor (Client Rep)",
        uploadedAt: "17 Dec 2026, 06:05 PM",
      },
    ],
    pendingDocuments: ["Notarized Vakalatnama"],
  },
  {
    id: "apr-4",
    requestType: "Expense Approval",
    subtitle: "Client Visit - Pune",
    detailLine1: "Amount: ₹2,500",
    detailLine2: "2 receipts uploaded",
    requestedBy: "Adv. Sagar Kulkarni",
    requesterRole: "Associate",
    requestedDate: "17 Dec 2026",
    requestedTime: "02:10 PM",
    status: "Pending",
    awaitingMyAction: false,
    notes:
      "Travel & toll reimbursement for Sub-Registrar Office inspection in Shivajinagar, Pune.",
    uploadedDocuments: [
      {
        id: "vd-8",
        name: "Toll_Fuel_Receipt.jpg",
        docType: "Travel Receipt",
        size: "520 KB",
        uploadedBy: "Field Visitor (Sagar K.)",
        uploadedAt: "17 Dec 2026, 01:55 PM",
      },
      {
        id: "vd-9",
        name: "SRO_Visit_Token.jpg",
        docType: "Visit Proof",
        size: "390 KB",
        uploadedBy: "Field Visitor (Sagar K.)",
        uploadedAt: "17 Dec 2026, 01:58 PM",
      },
    ],
  },
  {
    id: "apr-5",
    requestType: "Document Approval",
    subtitle: "Legal Notice Draft",
    detailLine1: "File: Notice_Draft.docx",
    detailLine2: "2 documents uploaded",
    requestedBy: "Adv. Rutuja Desai",
    requesterRole: "Associate",
    requestedDate: "16 Dec 2026",
    requestedTime: "01:45 PM",
    status: "Pending",
    awaitingMyAction: false,
    notes:
      "Section 138 NI Act statutory demand notice draft awaiting senior review.",
    uploadedDocuments: [
      {
        id: "vd-10",
        name: "Notice_Draft.docx",
        docType: "Legal Notice Draft",
        size: "850 KB",
        uploadedBy: "Visitor (Priya Sharma)",
        uploadedAt: "16 Dec 2026, 01:30 PM",
      },
      {
        id: "vd-11",
        name: "Dishonoured_Cheque_Scan.pdf",
        docType: "Bank Return Memo",
        size: "720 KB",
        uploadedBy: "Visitor (Priya Sharma)",
        uploadedAt: "16 Dec 2026, 01:32 PM",
      },
    ],
    pendingDocuments: ["Original Postal Receipt", "Client Authorization Letter"],
  },
  {
    id: "apr-6",
    requestType: "Case Document Approval",
    subtitle: "Vakalatnama - Suit No. 89/2026",
    detailLine1: "File: Vakalatnama_Signed.pdf",
    detailLine2: "Size: 640 KB",
    requestedBy: "Adv. Vaibhav Wable",
    requesterRole: "Court Advocate",
    requestedDate: "15 Dec 2026",
    requestedTime: "11:10 AM",
    status: "Approved",
    awaitingMyAction: false,
    notes: "Signed Vakalatnama verified and stamped.",
    reviewerRemark: "Approved for immediate filing.",
    uploadedDocuments: [
      {
        id: "vd-12",
        name: "Vakalatnama_Signed.pdf",
        docType: "Signed Vakalatnama",
        size: "640 KB",
        uploadedBy: "Visitor (Amol Kale)",
        uploadedAt: "15 Dec 2026, 10:50 AM",
      },
    ],
  },
  {
    id: "apr-7",
    requestType: "Expense Approval",
    subtitle: "Certified Copy & Stamp Fee",
    detailLine1: "Amount: ₹1,850",
    detailLine2: "Category: Court Fees",
    requestedBy: "Adv. Prashant Gosavi",
    requesterRole: "Registration Specialist",
    requestedDate: "14 Dec 2026",
    requestedTime: "05:00 PM",
    status: "Approved",
    awaitingMyAction: false,
    notes: "Receipt attached for District Court certified order copy.",
    reviewerRemark: "Cleared by Accounts.",
    uploadedDocuments: [
      {
        id: "vd-13",
        name: "Certified_Copy_Receipt.pdf",
        docType: "Court Fee Receipt",
        size: "480 KB",
        uploadedBy: "Field Visitor (Prashant G.)",
        uploadedAt: "14 Dec 2026, 04:40 PM",
      },
    ],
  },
  {
    id: "apr-8",
    requestType: "Document Approval",
    subtitle: "Sale Deed Draft (Draft v1)",
    detailLine1: "File: Sale_Deed_v1.docx",
    detailLine2: "Size: 1.9 MB",
    requestedBy: "Adv. Tamanna Rohra",
    requesterRole: "Conveyancing Executive",
    requestedDate: "13 Dec 2026",
    requestedTime: "04:05 PM",
    status: "Rejected",
    awaitingMyAction: false,
    notes: "Initial draft submitted before boundary survey update.",
    reviewerRemark: "Update survey number & indemnity clause before resubmission.",
    uploadedDocuments: [
      {
        id: "vd-14",
        name: "Sale_Deed_v1.docx",
        docType: "Sale Deed Draft",
        size: "1.9 MB",
        uploadedBy: "Visitor (Vikram Joshi)",
        uploadedAt: "13 Dec 2026, 03:45 PM",
      },
    ],
  },
];

const CATEGORY_ICON_MAP: Record<
  RequestCategory,
  {
    icon: React.ComponentType<{ className?: string }>;
    bg: string;
    color: string;
  }
> = {
  "Case Document Approval": {
    icon: FileText,
    bg: "bg-sky-100/80",
    color: "text-sky-700",
  },
  "Appointment Approval": {
    icon: Calendar,
    bg: "bg-violet-100/80",
    color: "text-violet-700",
  },
  "Case Filing Approval": {
    icon: Gavel,
    bg: "bg-emerald-100/80",
    color: "text-emerald-700",
  },
  "Expense Approval": {
    icon: IndianRupee,
    bg: "bg-amber-100/80",
    color: "text-[#B47B14]",
  },
  "Document Approval": {
    icon: FileCheck2,
    bg: "bg-indigo-100/80",
    color: "text-indigo-700",
  },
};

const STATUS_BADGE: Record<ApprovalStatus, string> = {
  Pending: "bg-amber-50 text-[#B47B14] border-amber-200/80",
  Approved: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200/80",
};

const AVATAR_TONES = [
  "bg-[#14243B] text-white",
  "bg-[#B47B14] text-white",
  "bg-emerald-700 text-white",
  "bg-amber-700 text-white",
  "bg-slate-700 text-white",
];

function getInitials(name: string) {
  return name
    .replace(/^Adv\.\s+/i, "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function ApprovalsPage() {
  const { currentEmployee } = useMember();
  if (!currentEmployee.isAdmin) {
    return <EmployeeApprovalsView />;
  }
  return <AdminApprovalsContent />;
}

function AdminApprovalsContent() {
  const [approvals, setApprovals] =
    useState<ApprovalRequest[]>(INITIAL_APPROVALS);
  const [activeTab, setActiveTab] = useState<TabFilter>("Pending");
  const [awaitingOnly, setAwaitingOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeOption>("Last 30 Days");
  const [currentPage, setCurrentPage] = useState(1);

  const [reviewingItem, setReviewingItem] = useState<ApprovalRequest | null>(
    null
  );
  const [previewDoc, setPreviewDoc] = useState<VisitorDocument | null>(null);
  const [remarkDraft, setRemarkDraft] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const pageSize = 5;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const counts = useMemo(() => {
    const pending = approvals.filter((a) => a.status === "Pending").length;
    const approved = approvals.filter((a) => a.status === "Approved").length;
    const rejected = approvals.filter((a) => a.status === "Rejected").length;
    const awaiting = approvals.filter(
      (a) => a.status === "Pending" && a.awaitingMyAction
    ).length;
    return { pending, approved, rejected, awaiting };
  }, [approvals]);

  const filteredApprovals = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return approvals.filter((item) => {
      if (awaitingOnly) {
        if (!(item.status === "Pending" && item.awaitingMyAction)) return false;
      } else if (activeTab !== "All" && item.status !== activeTab) {
        return false;
      }

      if (
        q &&
        !item.requestType.toLowerCase().includes(q) &&
        !item.subtitle.toLowerCase().includes(q) &&
        !item.detailLine1.toLowerCase().includes(q) &&
        !item.requestedBy.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [approvals, activeTab, awaitingOnly, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredApprovals.length / pageSize)
  );
  const safePage = Math.min(currentPage, totalPages);
  const paginatedApprovals = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredApprovals.slice(start, start + pageSize);
  }, [filteredApprovals, safePage]);

  const handleDecision = (
    id: string,
    nextStatus: "Approved" | "Rejected",
    remark?: string
  ) => {
    setApprovals((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
            ...item,
            status: nextStatus,
            awaitingMyAction: false,
            reviewerRemark: remark?.trim() || item.reviewerRemark,
          }
          : item
      )
    );
    setReviewingItem(null);
    setPreviewDoc(null);
    setRemarkDraft("");
    showToast(`Request ${nextStatus.toLowerCase()} successfully.`);
  };

  return (
    <div className="space-y-5 animate-reveal">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 border border-[#D99B26]/30 text-[#B47B14] shadow-xs">
            <Check className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#14243B]">Approvals</h1>
            <p className="text-sm text-slate-500">
              Review and manage all pending approval requests
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[230px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search approvals, cases, clients..."
              className="w-full rounded-xl border border-slate-200 bg-white/75 backdrop-blur-2xl py-2 pl-9 pr-3 text-xs text-slate-700 shadow-xs outline-none focus:border-[#B47B14] focus:bg-white"
            />
          </div>

          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#B47B14]" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeOption)}
              className="appearance-none rounded-xl border border-slate-200 bg-white/75 backdrop-blur-2xl py-2 pl-9 pr-8 text-xs font-semibold text-[#14243B] shadow-xs outline-none transition hover:border-[#B89B72] focus:border-[#B47B14]"
            >
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Today">Today</option>
              <option value="All Time">All Time</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          </div>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-reveal-delay-1">
        <button
          type="button"
          onClick={() => {
            setAwaitingOnly(false);
            setActiveTab("Pending");
            setCurrentPage(1);
          }}
          className={`group flex items-center justify-between rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:border-[#B89B72] ${!awaitingOnly && activeTab === "Pending"
            ? "border-amber-300 ring-1 ring-amber-200"
            : "border-slate-200"
            }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-100/80 text-sky-600">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-[#14243B]">
                {counts.pending}
              </div>
              <div className="text-xs font-medium text-slate-500">
                Pending Approvals
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#B47B14]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setAwaitingOnly(false);
            setActiveTab("Approved");
            setCurrentPage(1);
          }}
          className={`group flex items-center justify-between rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:border-[#B89B72] ${!awaitingOnly && activeTab === "Approved"
            ? "border-amber-300 ring-1 ring-amber-200"
            : "border-slate-200"
            }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-[#14243B]">
                {counts.approved}
              </div>
              <div className="text-xs font-medium text-slate-500">Approved</div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#B47B14]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setAwaitingOnly(false);
            setActiveTab("Rejected");
            setCurrentPage(1);
          }}
          className={`group flex items-center justify-between rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:border-[#B89B72] ${!awaitingOnly && activeTab === "Rejected"
            ? "border-amber-300 ring-1 ring-amber-200"
            : "border-slate-200"
            }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-100/80 text-rose-600">
              <XCircle className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-[#14243B]">
                {counts.rejected}
              </div>
              <div className="text-xs font-medium text-slate-500">Rejected</div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#B47B14]" />
        </button>

        <button
          type="button"
          onClick={() => {
            setAwaitingOnly(true);
            setCurrentPage(1);
          }}
          className={`group flex items-center justify-between rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:border-[#B89B72] ${awaitingOnly
            ? "border-amber-300 ring-1 ring-amber-200"
            : "border-slate-200"
            }`}
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100/80 text-[#B47B14]">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-[#14243B]">
                {counts.awaiting}
              </div>
              <div className="text-xs font-medium text-slate-500">
                Awaiting Your Action
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-[#B47B14]" />
        </button>
      </div>

      {/* Filter Tab Pills */}
      <div className="flex flex-wrap items-center gap-2 animate-reveal-delay-2">
        {(
          [
            {
              key: "Pending",
              label: `Pending (${counts.pending})`,
              icon: Clock,
            },
            {
              key: "Approved",
              label: `Approved (${counts.approved})`,
              icon: CheckCircle2,
            },
            {
              key: "Rejected",
              label: `Rejected (${counts.rejected})`,
              icon: XCircle,
            },
            {
              key: "All",
              label: "All Requests",
              icon: ListFilter,
            },
          ] as Array<{
            key: TabFilter;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }>
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = !awaitingOnly && activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setAwaitingOnly(false);
                setActiveTab(tab.key);
                setCurrentPage(1);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${isActive
                ? "bg-[#14243B] text-white shadow-xs"
                : "border border-slate-200 bg-white/75 text-slate-700 hover:bg-white"
                }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}

        {awaitingOnly && (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-amber-100/90 px-3 py-2 text-xs font-semibold text-[#B47B14]">
            Awaiting Your Action ({counts.awaiting})
            <button
              type="button"
              onClick={() => setAwaitingOnly(false)}
              className="rounded-full hover:bg-amber-200/70 p-0.5"
              aria-label="Clear awaiting filter"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        )}
      </div>

      {/* Approvals Table Card */}
      <div className="flex flex-col rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl shadow-xs animate-reveal-delay-3">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <th className="py-3.5 pl-5 pr-3 w-10">#</th>
                <th className="px-3 py-3.5">Request Type</th>
                <th className="px-3 py-3.5">Details</th>
                <th className="px-3 py-3.5">Requested By</th>
                <th className="px-3 py-3.5">Requested On</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="py-3.5 pl-3 pr-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 text-sm">
              {paginatedApprovals.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No approval requests match your current filter.
                  </td>
                </tr>
              ) : (
                paginatedApprovals.map((item, idx) => {
                  const cat = CATEGORY_ICON_MAP[item.requestType];
                  const CatIcon = cat.icon;
                  const rowNum = (safePage - 1) * pageSize + idx + 1;
                  const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];

                  return (
                    <tr
                      key={item.id}
                      onClick={() => {
                        setReviewingItem(item);
                        setPreviewDoc(null);
                        setRemarkDraft(item.reviewerRemark || "");
                      }}
                      className="cursor-pointer transition hover:bg-white/80"
                    >
                      <td className="py-3.5 pl-5 pr-3 text-xs font-semibold text-slate-500">
                        {rowNum}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${cat.bg} ${cat.color}`}
                          >
                            <CatIcon className="h-4 w-4" />
                          </div>
                          <div>
                            <div className="text-xs font-bold text-[#14243B]">
                              {item.requestType}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {item.subtitle}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="text-xs font-medium text-[#14243B]">
                          {item.detailLine1}
                        </div>
                        {item.detailLine2 && (
                          <div className="text-[11px] text-slate-500">
                            {item.detailLine2}
                          </div>
                        )}
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${avatarTone}`}
                          >
                            {getInitials(item.requestedBy)}
                          </div>
                          <div>
                            <div className="text-xs font-semibold text-[#14243B] whitespace-nowrap">
                              {item.requestedBy}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {item.requesterRole}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <div className="text-xs font-medium text-[#14243B]">
                          {item.requestedDate}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.requestedTime}
                        </div>
                      </td>

                      <td className="px-3 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${STATUS_BADGE[item.status]}`}
                        >
                          {item.status === "Pending" && (
                            <Clock className="h-3 w-3" />
                          )}
                          {item.status === "Approved" && (
                            <CheckCircle2 className="h-3 w-3" />
                          )}
                          {item.status === "Rejected" && (
                            <XCircle className="h-3 w-3" />
                          )}
                          {item.status}
                        </span>
                      </td>

                      <td
                        className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setReviewingItem(item);
                            setPreviewDoc(null);
                            setRemarkDraft(item.reviewerRemark || "");
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14243B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E3352]"
                        >
                          <span>Review</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-500">
          <span>
            Showing{" "}
            {filteredApprovals.length === 0
              ? 0
              : (safePage - 1) * pageSize + 1}
            –{Math.min(safePage * pageSize, filteredApprovals.length)} of{" "}
            {filteredApprovals.length} approvals
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map(
              (pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setCurrentPage(pageNum)}
                  className={`flex h-7 min-w-7 items-center justify-center rounded-lg px-2 text-xs font-semibold transition ${pageNum === safePage
                    ? "bg-[#14243B] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  {pageNum}
                </button>
              )
            )}

            <button
              type="button"
              disabled={safePage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Review Approval Modal Popup */}
      {reviewingItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
            onClick={() => setReviewingItem(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E8DFCE] border-t-4 border-t-[#D99B26] bg-[#FAF7F0]/95 backdrop-blur-2xl p-6 shadow-2xl animate-reveal"
            >
              <button
                type="button"
                onClick={() => setReviewingItem(null)}
                aria-label="Close review modal"
                className="absolute right-4 top-4 rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 transition hover:bg-white hover:text-[#14243B]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-3.5 pr-8">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${CATEGORY_ICON_MAP[reviewingItem.requestType].bg} ${CATEGORY_ICON_MAP[reviewingItem.requestType].color}`}
                >
                  {React.createElement(
                    CATEGORY_ICON_MAP[reviewingItem.requestType].icon,
                    { className: "h-5 w-5" }
                  )}
                </div>
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[reviewingItem.status]}`}
                  >
                    {reviewingItem.status}
                  </span>
                  <h3 className="mt-1 text-lg font-bold text-[#14243B]">
                    {reviewingItem.requestType}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {reviewingItem.subtitle}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-xs">
                <div>
                  <span className="text-[11px] text-slate-400">Requested By</span>
                  <p className="font-semibold text-[#14243B]">
                    {reviewingItem.requestedBy}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {reviewingItem.requesterRole}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400">Requested On</span>
                  <p className="font-semibold text-[#14243B]">
                    {reviewingItem.requestedDate}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {reviewingItem.requestedTime}
                  </p>
                </div>
                <div className="col-span-2 border-t border-slate-100 pt-2.5">
                  <span className="text-[11px] text-slate-400">
                    Request Details
                  </span>
                  <p className="font-semibold text-[#14243B]">
                    {reviewingItem.detailLine1}
                    {reviewingItem.detailLine2
                      ? ` • ${reviewingItem.detailLine2}`
                      : ""}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-2xl border border-amber-200/70 bg-amber-50/60 p-3.5 text-xs text-slate-700">
                <span className="mb-1 block text-[11px] font-semibold text-[#B47B14]">
                  Submission Note
                </span>
                {reviewingItem.notes}
              </div>

              {/* Uploaded Documents by Visitor */}
              <div className="mt-3 rounded-2xl border border-slate-200/80 bg-white/85 p-3.5">
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#14243B]">
                    <Paperclip className="h-3.5 w-3.5 text-[#B47B14]" />
                    Uploaded Documents by Visitor ({reviewingItem.uploadedDocuments.length})
                  </span>
                  <span className="text-[11px] font-medium text-slate-400">
                    Click View to inspect
                  </span>
                </div>

                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {reviewingItem.uploadedDocuments.map((doc) => {
                    const isPreviewing = previewDoc?.id === doc.id;
                    return (
                      <div
                        key={doc.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${isPreviewing
                          ? "border-[#D99B26] bg-amber-50/70"
                          : "border-slate-200/80 bg-slate-50/60 hover:bg-white"
                          }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <FileText className="h-4 w-4 shrink-0 text-[#B47B14]" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-[#14243B]">
                              {doc.name}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {doc.docType} • {doc.size} • {doc.uploadedBy}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setPreviewDoc(isPreviewing ? null : doc)
                          }
                          className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${isPreviewing
                            ? "bg-[#B47B14] text-white"
                            : "border border-slate-200 bg-white text-[#14243B] hover:border-[#B47B14]"
                            }`}
                        >
                          <Eye className="h-3 w-3" />
                          {isPreviewing ? "Hide" : "View"}
                        </button>
                      </div>
                    );
                  })}
                </div>

              {previewDoc && (
                <div className="mt-2.5 rounded-xl border border-[#D99B26]/50 bg-[#FAF7F0] p-2.5 text-xs">
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span className="font-bold text-[#14243B] truncate">
                      {previewDoc.name}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(null)}
                      className="ml-2 shrink-0 text-[11px] font-semibold text-slate-500 hover:text-[#14243B]"
                    >
                      Close
                    </button>
                  </div>
                  <img
                    src={previewDoc.previewUrl || "/images/dummy-uploaded-doc.jpg"}
                    alt={previewDoc.name}
                    className="w-full max-h-64 rounded-lg border border-[#E8DFCE] bg-white object-cover shadow-2xs"
                  />
                </div>
              )}
              </div>

              {/* Pending Documents from Visitor */}
              <div className="mt-3 rounded-2xl border border-amber-200/80 bg-amber-50/45 p-3.5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs font-bold text-[#14243B]">
                    <Clock className="h-3.5 w-3.5 text-[#B47B14]" />
                    Pending Documents (
                    {reviewingItem.pendingDocuments?.length ?? 0})
                  </span>
                </div>

                {!reviewingItem.pendingDocuments ||
                reviewingItem.pendingDocuments.length === 0 ? (
                  <p className="text-[11px] font-medium text-emerald-700">
                    All required documents have been submitted by the visitor.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {reviewingItem.pendingDocuments.map((docName, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-white/85 px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[#14243B]">
                          {docName}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-[#B47B14]">
                          Pending
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-3">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#14243B]">
                  <MessageSquare className="h-3.5 w-3.5 text-[#B47B14]" />
                  Reviewer Remarks (Optional)
                </label>
                <textarea
                  rows={2}
                  value={remarkDraft}
                  onChange={(e) => setRemarkDraft(e.target.value)}
                  placeholder="Add approval note or rejection reason..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 outline-none focus:border-[#B47B14]"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handleDecision(reviewingItem.id, "Rejected", remarkDraft)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 py-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                >
                  <XCircle className="h-4 w-4" />
                  Reject
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleDecision(reviewingItem.id, "Approved", remarkDraft)
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-2.5 text-xs font-semibold text-white shadow-sm transition hover:brightness-105"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Approve Request
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
