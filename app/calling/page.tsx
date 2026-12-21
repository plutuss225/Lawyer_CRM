"use client";

import React, { useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Phone,
  Hourglass,
  PhoneCall,
  CheckCircle2,
  Grid3X3,
  RefreshCw,
  Calendar,
  Clock,
  MapPin,
  Search,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  UploadCloud,
  LayoutGrid,
  List,
  FileText,
  Send,
  User,
  Check,
  X,
  Plus,
  ListFilter,
  PhoneOff,
  Eye,
} from "lucide-react";

type CallStatus =
  | "Completed"
  | "Pending"
  | "Incoming Call"
  | "Call Back"
  | "Not Reachable"
  | "Busy"
  | "Switch Off"
  | "Not Interested"
  | "Wrong Number"
  | "Dialed"
  | "Callback";

const SET_STATUS_OPTIONS: CallStatus[] = [
  "Completed",
  "Pending",
  "Incoming Call",
  "Call Back",
  "Not Reachable",
  "Busy",
  "Switch Off",
  "Not Interested",
  "Wrong Number",
];
type DateRangeOption = "Last 7 Days" | "Today" | "Last 30 Days" | "All Time";
type RightTab = "details" | "visit" | "documents";
type KpiFilter = "all" | "pending" | "completed" | "dialed" | "callback";

interface ChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

interface UploadedDoc {
  id: string;
  name: string;
  size: string;
  uploadedAt: string;
}

interface CallLogEntry {
  id: string;
  time: string;
  duration: string;
  outcome: string;
  note: string;
}

interface ScheduledVisit {
  id: string;
  date: string;
  time: string;
  location: string;
  type: string;
}

interface CallLead {
  id: string;
  name: string;
  mobile: string;
  status: CallStatus;
  nextAction: string;
  nextActionSub?: string;
  caseType: string;
  lastCalled: string;
  callCount: number;
  notes: string;
  checklist: ChecklistItem[];
  uploadedDocs: UploadedDoc[];
  callLogs: CallLogEntry[];
  visits: ScheduledVisit[];
}

const DEFAULT_CHECKLIST: Omit<ChecklistItem, "checked">[] = [
  { id: "app-form", label: "Application Form" },
  { id: "id-proof", label: "ID Proof (Aadhaar/PAN)" },
  { id: "address-proof", label: "Address Proof" },
  { id: "business-proof", label: "Business Proof" },
  { id: "photos", label: "Photos" },
  { id: "other-docs", label: "Other Documents" },
];

const INITIAL_LEADS: CallLead[] = [
  {
    id: "lead-1",
    name: "Rohit Sharma",
    mobile: "+91 98765 43210",
    status: "Completed",
    nextAction: "—",
    caseType: "License Case",
    lastCalled: "Today, 11:20 AM",
    callCount: 3,
    notes:
      "Client confirmed document availability for property & trade license verification. Ready for admin review.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx < 3,
    })),
    uploadedDocs: [
      {
        id: "doc-1",
        name: "Rohit_Application_Form.pdf",
        size: "1.4 MB",
        uploadedAt: "Today, 11:25 AM",
      },
      {
        id: "doc-2",
        name: "Aadhaar_PAN_Rohit.pdf",
        size: "860 KB",
        uploadedAt: "Today, 11:26 AM",
      },
    ],
    callLogs: [
      {
        id: "log-1",
        time: "Today, 11:20 AM",
        duration: "04m 18s",
        outcome: "Completed",
        note: "Verified Aadhaar, PAN, and address proof requirements.",
      },
      {
        id: "log-2",
        time: "Yesterday, 03:45 PM",
        duration: "02m 05s",
        outcome: "Dialed",
        note: "Briefed client on License Case filing checklist.",
      },
    ],
    visits: [],
  },
  {
    id: "lead-2",
    name: "Priya Patil",
    mobile: "+91 87654 32109",
    status: "Pending",
    nextAction: "Call Again",
    nextActionSub: "(Tomorrow, 10 AM)",
    caseType: "Property Registration",
    lastCalled: "Yesterday, 05:10 PM",
    callCount: 1,
    notes: "Requested callback tomorrow morning after consulting family.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx === 0,
    })),
    uploadedDocs: [],
    callLogs: [
      {
        id: "log-3",
        time: "Yesterday, 05:10 PM",
        duration: "01m 42s",
        outcome: "Pending",
        note: "Client in a meeting, asked to call tomorrow at 10 AM.",
      },
    ],
    visits: [],
  },
  {
    id: "lead-3",
    name: "Sanjay Bhosale",
    mobile: "+91 76543 21098",
    status: "Dialed",
    nextAction: "Follow Up",
    caseType: "Civil Litigation",
    lastCalled: "Today, 09:40 AM",
    callCount: 2,
    notes: "Shared initial court notice details; awaiting scanned copy.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx < 2,
    })),
    uploadedDocs: [],
    callLogs: [
      {
        id: "log-4",
        time: "Today, 09:40 AM",
        duration: "03m 12s",
        outcome: "Dialed",
        note: "Discussed summons timeline and fee retainer.",
      },
    ],
    visits: [],
  },
  {
    id: "lead-4",
    name: "Neha Deshmukh",
    mobile: "+91 65432 10987",
    status: "Callback",
    nextAction: "Call Back",
    nextActionSub: "(Today, 4 PM)",
    caseType: "Corporate Advisory",
    lastCalled: "Today, 10:15 AM",
    callCount: 2,
    notes: "Director KYC documents pending from partner office.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx < 4,
    })),
    uploadedDocs: [],
    callLogs: [
      {
        id: "log-5",
        time: "Today, 10:15 AM",
        duration: "02m 50s",
        outcome: "Callback",
        note: "Will confirm board resolution status at 4 PM.",
      },
    ],
    visits: [],
  },
  {
    id: "lead-5",
    name: "Amol Kale",
    mobile: "+91 54321 09876",
    status: "Completed",
    nextAction: "—",
    caseType: "Revenue Matter",
    lastCalled: "2 days ago",
    callCount: 4,
    notes: "7/12 extract & mutation entries verified and sent to admin.",
    checklist: DEFAULT_CHECKLIST.map((item) => ({
      ...item,
      checked: true,
    })),
    uploadedDocs: [
      {
        id: "doc-3",
        name: "7_12_Extract_Amol_Kale.pdf",
        size: "2.1 MB",
        uploadedAt: "2 days ago",
      },
    ],
    callLogs: [],
    visits: [],
  },
  {
    id: "lead-6",
    name: "Sneha More",
    mobile: "+91 43210 98765",
    status: "Dialed",
    nextAction: "Follow Up",
    caseType: "Stamp Duty & Docs",
    lastCalled: "Today, 12:05 PM",
    callCount: 1,
    notes: "Explained stamp duty valuation and e-registration slots.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx === 1,
    })),
    uploadedDocs: [],
    callLogs: [],
    visits: [],
  },
  {
    id: "lead-7",
    name: "Rahul Pawar",
    mobile: "+91 92109 87654",
    status: "Pending",
    nextAction: "Call Again",
    nextActionSub: "(Today, 5 PM)",
    caseType: "Matrimonial Dispute",
    lastCalled: "Yesterday, 02:30 PM",
    callCount: 1,
    notes: "Initial consultation inquiry; follow up at 5 PM.",
    checklist: DEFAULT_CHECKLIST.map((item) => ({
      ...item,
      checked: false,
    })),
    uploadedDocs: [],
    callLogs: [],
    visits: [],
  },
  {
    id: "lead-8",
    name: "Pooja Shinde",
    mobile: "+91 81098 76543",
    status: "Completed",
    nextAction: "—",
    caseType: "License Case",
    lastCalled: "Yesterday, 04:15 PM",
    callCount: 3,
    notes: "All required documents collected and verified.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx < 5,
    })),
    uploadedDocs: [],
    callLogs: [],
    visits: [],
  },
  {
    id: "lead-9",
    name: "Vikram Joshi",
    mobile: "+91 98230 11223",
    status: "Callback",
    nextAction: "Call Back",
    nextActionSub: "(Tomorrow, 11 AM)",
    caseType: "Property & Real Estate",
    lastCalled: "Today, 01:10 PM",
    callCount: 2,
    notes: "Needs title search report timeline.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx < 2,
    })),
    uploadedDocs: [],
    callLogs: [],
    visits: [],
  },
  {
    id: "lead-10",
    name: "Kavita Kulkarni",
    mobile: "+91 97650 44556",
    status: "Pending",
    nextAction: "Follow Up",
    caseType: "Civil Litigation",
    lastCalled: "2 days ago",
    callCount: 1,
    notes: "Awaiting certified copy of lower court order.",
    checklist: DEFAULT_CHECKLIST.map((item, idx) => ({
      ...item,
      checked: idx === 0,
    })),
    uploadedDocs: [],
    callLogs: [],
    visits: [],
  },
];

const STATUS_STYLES: Record<CallStatus, string> = {
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  Pending: "bg-amber-50 text-amber-700 border-amber-200/80",
  "Incoming Call": "bg-sky-50 text-sky-700 border-sky-200/80",
  "Call Back": "bg-violet-50 text-violet-700 border-violet-200/80",
  "Not Reachable": "bg-orange-50 text-orange-700 border-orange-200/80",
  Busy: "bg-yellow-50 text-yellow-700 border-yellow-200/80",
  "Switch Off": "bg-slate-100 text-slate-700 border-slate-300/80",
  "Not Interested": "bg-rose-50 text-rose-700 border-rose-200/80",
  "Wrong Number": "bg-red-50 text-red-700 border-red-200/80",
  Dialed: "bg-sky-50 text-sky-700 border-sky-200/80",
  Callback: "bg-violet-50 text-violet-700 border-violet-200/80",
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
    .split(" ")
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function CallingPage() {
  const [leads, setLeads] = useState<CallLead[]>(INITIAL_LEADS);
  const [selectedLeadId, setSelectedLeadId] = useState<string>(INITIAL_LEADS[0].id);
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [dateRange, setDateRange] = useState<DateRangeOption>("Last 7 Days");
  const [kpiFilter, setKpiFilter] = useState<KpiFilter>("all");
  const [statusFilter, setStatusFilter] = useState<string>("All Leads");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rightTab, setRightTab] = useState<RightTab>("details");
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  // Active call & toast state
  const [activeCallLead, setActiveCallLead] = useState<CallLead | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Schedule visit inputs
  const [visitDate, setVisitDate] = useState("");
  const [visitTime, setVisitTime] = useState("");
  const [visitLocation, setVisitLocation] = useState("");
  const [visitType, setVisitType] = useState("Office Consultation");

  // Call note draft
  const [noteDraft, setNoteDraft] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pageSize = 8;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const openLeadModal = (leadId: string, tab?: RightTab) => {
    setSelectedLeadId(leadId);
    if (tab) setRightTab(tab);
    setIsLeadModalOpen(true);
  };

  const selectedLead = useMemo(
    () => leads.find((l) => l.id === selectedLeadId) || leads[0],
    [leads, selectedLeadId]
  );

  // KPI counts derived dynamically from state
  const stats = useMemo(() => {
    const totalLeads = leads.length;
    const pending = leads.filter((l) => l.status === "Pending").length;
    const completed = leads.filter((l) => l.status === "Completed").length;
    const dialed = leads.filter(
      (l) => l.status === "Dialed" || l.status === "Incoming Call"
    ).length;
    const callback = leads.filter(
      (l) => l.status === "Callback" || l.status === "Call Back"
    ).length;
    const totalCalling = leads.reduce((sum, l) => sum + l.callCount, 0);

    return {
      totalLeads,
      pending,
      totalCalling,
      completed,
      dialed,
      callback,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return leads.filter((lead) => {
      if (kpiFilter === "pending" && lead.status !== "Pending") return false;
      if (kpiFilter === "completed" && lead.status !== "Completed") return false;
      if (
        kpiFilter === "dialed" &&
        lead.status !== "Dialed" &&
        lead.status !== "Incoming Call"
      )
        return false;
      if (
        kpiFilter === "callback" &&
        lead.status !== "Callback" &&
        lead.status !== "Call Back"
      )
        return false;

      if (statusFilter !== "All Leads" && lead.status !== statusFilter) {
        return false;
      }

      if (
        q &&
        !lead.name.toLowerCase().includes(q) &&
        !lead.mobile.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [leads, kpiFilter, statusFilter, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLeads = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredLeads.slice(start, start + pageSize);
  }, [filteredLeads, safePage]);

  const updateLead = (id: string, updater: (lead: CallLead) => CallLead) => {
    setLeads((prev) => prev.map((l) => (l.id === id ? updater(l) : l)));
  };

  const handleCallLead = (e: React.MouseEvent, lead: CallLead) => {
    e.stopPropagation();
    setSelectedLeadId(lead.id);
    setActiveCallLead(lead);
    if (typeof window !== "undefined") {
      window.location.href = `tel:${lead.mobile.replace(/\s+/g, "")}`;
    }
    const nowLabel = "Just now";
    updateLead(lead.id, (prev) => ({
      ...prev,
      status: prev.status === "Completed" ? "Completed" : "Dialed",
      lastCalled: nowLabel,
      callCount: prev.callCount + 1,
      callLogs: [
        {
          id: `log-${Date.now()}`,
          time: nowLabel,
          duration: "01m 15s",
          outcome: "Dialed",
          note: "Outbound call initiated from LegalDesk Calling.",
        },
        ...prev.callLogs,
      ],
    }));
    showToast(`Calling ${lead.name} (${lead.mobile})...`);
  };

  const handleSetQuickAction = (
    leadId: string,
    nextAction: string,
    status: CallStatus,
    nextActionSub?: string
  ) => {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === leadId ? { ...l, nextAction, nextActionSub, status } : l
      )
    );
    showToast(`Updated next action to "${nextAction}"`);
  };

  const handleToggleChecklist = (itemId: string) => {
    updateLead(selectedLead.id, (prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === itemId ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const handleFilesAdded = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newDocs: UploadedDoc[] = Array.from(fileList).map((f, i) => ({
      id: `doc-${Date.now()}-${i}`,
      name: f.name,
      size:
        f.size >= 1024 * 1024
          ? `${(f.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(f.size / 1024))} KB`,
      uploadedAt: "Just now",
    }));

    updateLead(selectedLead.id, (prev) => ({
      ...prev,
      uploadedDocs: [...newDocs, ...prev.uploadedDocs],
    }));
    showToast(
      `Uploaded ${newDocs.length} document${newDocs.length > 1 ? "s" : ""} for ${selectedLead.name}`
    );
  };

  const handleSendToAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (visitDate || visitTime || visitLocation) {
      updateLead(selectedLead.id, (prev) => ({
        ...prev,
        visits: [
          {
            id: `visit-${Date.now()}`,
            date: visitDate || "TBD",
            time: visitTime || "TBD",
            location: visitLocation || "Chamber Office",
            type: visitType,
          },
          ...prev.visits,
        ],
      }));
    }
    showToast(`Lead & visit details for ${selectedLead.name} sent to Admin!`);
    setVisitDate("");
    setVisitTime("");
    setVisitLocation("");
  };

  const handleSaveNote = () => {
    if (!noteDraft.trim()) return;
    updateLead(selectedLead.id, (prev) => ({
      ...prev,
      notes: noteDraft.trim(),
    }));
    setNoteDraft("");
    showToast("Call note saved");
  };

  const kpiCards: Array<{
    key: KpiFilter;
    label: string;
    value: number;
    trend: string;
    trendDown?: boolean;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    iconColor: string;
    waveColor: string;
  }> = [
      {
        key: "all",
        label: "Call Made",
        value: stats.totalCalling,
        trend: "12%",
        icon: Phone,
        iconBg: "bg-sky-100/80",
        iconColor: "text-sky-600",
        waveColor: "from-sky-100/60 to-transparent",
      },
      {
        key: "pending",
        label: "Pending",
        value: stats.pending,
        trend: "8%",
        icon: Hourglass,
        iconBg: "bg-amber-100/80",
        iconColor: "text-[#B47B14]",
        waveColor: "from-amber-100/70 to-transparent",
      },
      {
        key: "callback",
        label: "Total Follow-up",
        value: stats.callback,
        trend: "5%",
        icon: RefreshCw,
        iconBg: "bg-violet-100/80",
        iconColor: "text-violet-600",
        waveColor: "from-violet-100/60 to-transparent",
      },
      {
        key: "completed",
        label: "Connected",
        value: stats.completed,
        trend: "10%",
        icon: CheckCircle2,
        iconBg: "bg-emerald-100/80",
        iconColor: "text-emerald-600",
        waveColor: "from-emerald-100/60 to-transparent",
      },
      {
        key: "dialed",
        label: "Docket",
        value: stats.dialed,
        trend: "6%",
        icon: Calendar,
        iconBg: "bg-blue-100/80",
        iconColor: "text-blue-600",
        waveColor: "from-blue-100/60 to-transparent",
      },
      {
        key: "all",
        label: "Missed Calls",
        value: leads.filter(
          (l) =>
            l.status === "Not Reachable" ||
            l.status === "Busy" ||
            l.status === "Switch Off"
        ).length,
        trend: "2%",
        trendDown: true,
        icon: PhoneOff,
        iconBg: "bg-rose-100/80",
        iconColor: "text-rose-600",
        waveColor: "from-rose-100/60 to-transparent",
      },
    ];

  return (
    <div className="space-y-5 animate-reveal">
      {/* Toast notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Active Call Banner */}
      {activeCallLead && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D99B26]/50 bg-gradient-to-r from-[#14243B] to-[#1E3352] px-4 py-3 text-white shadow-md">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D99B26] text-white animate-pulse">
              <PhoneCall className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                Active Call: {activeCallLead.name} ({activeCallLead.mobile})
              </p>
              <p className="text-xs text-slate-300">
                Case Type: {activeCallLead.caseType} • Connected via LegalDesk Dialer
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveCallLead(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500/90 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600"
          >
            <X className="h-3.5 w-3.5" />
            End Call
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 border border-[#D99B26]/30 text-[#B47B14] shadow-xs">
            <Phone className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#14243B]">Calling</h1>
            <p className="text-sm text-slate-500">
              Manage your call leads, track progress and increase follow-ups.
            </p>
          </div>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search clients, phone, or case..."
            className="w-full rounded-xl border border-slate-200 bg-white/75 backdrop-blur-2xl py-2 pl-9 pr-3 text-xs text-slate-700 shadow-xs outline-none focus:border-[#B47B14] focus:bg-white"
          />
        </div>
      </div>

      {/* 6 KPI Stat Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6 animate-reveal-delay-1">
        {kpiCards.map((card, idx) => {
          const Icon = card.icon;
          const isActive =
            (card.key === "all" && idx === 0 && kpiFilter === "all") ||
            (card.key !== "all" && kpiFilter === card.key);

          return (
            <button
              key={card.label}
              type="button"
              onClick={() => {
                setKpiFilter(card.key);
                setCurrentPage(1);
              }}
              className={`group relative overflow-hidden rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-sm hover:border-[#B89B72] ${isActive
                ? "border-amber-300 ring-1 ring-amber-200"
                : "border-slate-200"
                }`}
            >
              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t ${card.waveColor} opacity-60`}
              />
              <div className="relative flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${card.iconBg} ${card.iconColor}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-slate-500">
                    {card.label}
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-[#14243B]">
                      {card.value}
                    </span>
                    <span
                      className={`text-[11px] font-semibold ${
                        card.trendDown ? "text-rose-600" : "text-emerald-600"
                      }`}
                    >
                      {card.trendDown ? "↓" : "↑"} {card.trend}
                    </span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Call List Table (Full Width) */}
      <div className="animate-reveal-delay-2">
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl shadow-xs">
          {/* Card Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#B47B14] border border-amber-200/60">
                <ListFilter className="h-4 w-4" />
              </div>
              <h2 className="text-base font-bold text-[#14243B]">Call List</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="appearance-none rounded-xl border border-slate-200 bg-white/80 py-1.5 pl-3 pr-8 text-xs font-medium text-slate-700 outline-none focus:border-[#B47B14]"
                >
                  <option value="All Leads">All Status</option>
                  {SET_STATUS_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>

              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B47B14]" />
                <select
                  value={dateRange}
                  onChange={(e) =>
                    setDateRange(e.target.value as DateRangeOption)
                  }
                  className="appearance-none rounded-xl border border-slate-200 bg-white/80 py-1.5 pl-8 pr-8 text-xs font-medium text-slate-700 outline-none focus:border-[#B47B14]"
                >
                  <option value="Last 30 Days">Last 30 Days</option>
                  <option value="Last 7 Days">Last 7 Days</option>
                  <option value="Today">Today</option>
                  <option value="All Time">All Time</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-0.5">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === "grid"
                      ? "bg-[#CA8E1F] text-white"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  className={`rounded-lg p-1.5 transition ${
                    viewMode === "list"
                      ? "bg-[#CA8E1F] text-white"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                  title="List view"
                >
                  <List className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {viewMode === "grid" ? (
            <div className="grid grid-cols-1 gap-3.5 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {paginatedLeads.map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLeadId(lead.id)}
                  className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white/75 p-4 shadow-2xs transition hover:border-[#CA8E1F]/60 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-[#14243B]">
                        {lead.name}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {lead.mobile}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        lead.status === "Completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : lead.status === "Call Back" ||
                            lead.status === "Pending"
                          ? "bg-amber-50 text-amber-700"
                          : lead.status === "Not Interested"
                          ? "bg-rose-50 text-rose-700"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {lead.status}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{lead.lastCalled}</span>
                    <span className="font-medium text-[#B47B14]">
                      {lead.nextActionSub
                        ? lead.nextActionSub.replace(/[()]/g, "")
                        : lead.nextAction}
                    </span>
                  </div>

                  <div
                    className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => handleCallLead(e, lead)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#CA8E1F] py-1.5 text-xs font-semibold text-white hover:bg-[#B47B14]"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedLeadId(lead.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white py-1.5 text-xs font-semibold text-slate-700 hover:border-[#CA8E1F]"
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Table */
            <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200/80 bg-slate-50/60 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3 pl-5 pr-3">Client Name</th>
                  <th className="px-3 py-3">Phone</th>
                  <th className="px-3 py-3">Call Date &amp; Time</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Next Follow-Up</th>
                  <th className="py-3 pl-3 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-sm">
                {paginatedLeads.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-10 text-center text-sm text-slate-500"
                    >
                      No call leads match your current filter.
                    </td>
                  </tr>
                ) : (
                  paginatedLeads.map((lead, idx) => {
                    const isSelected =
                      isLeadModalOpen && lead.id === selectedLead.id;
                    const avatarTone = AVATAR_TONES[idx % AVATAR_TONES.length];

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => openLeadModal(lead.id, "details")}
                        className={`cursor-pointer transition ${
                          isSelected ? "bg-amber-50/75" : "hover:bg-white/80"
                        }`}
                      >
                        <td className="py-3 pl-5 pr-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${avatarTone}`}
                            >
                              {getInitials(lead.name)}
                            </div>
                            <span className="font-semibold text-[#14243B] whitespace-nowrap">
                              {lead.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-3 py-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            {lead.mobile}
                          </span>
                        </td>

                        <td className="px-3 py-3 text-xs text-slate-600 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                            {lead.lastCalled}
                          </span>
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLES[lead.status]}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {lead.status}
                          </span>
                        </td>

                        <td className="px-3 py-3 text-xs font-medium text-slate-600 whitespace-nowrap">
                          {lead.nextActionSub
                            ? lead.nextActionSub.replace(/[()]/g, "")
                            : lead.nextAction}
                        </td>

                        <td
                          className="py-3 pl-3 pr-5 text-right whitespace-nowrap"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={(e) => handleCallLead(e, lead)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                            >
                              <Phone className="h-3.5 w-3.5" />
                              Call
                            </button>
                            <button
                              type="button"
                              onClick={() => openLeadModal(lead.id, "details")}
                              title="View Lead Details"
                              aria-label={`View ${lead.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#14243B] transition hover:border-[#B47B14] hover:text-[#B47B14]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-500">
            <span>
              Showing{" "}
              {filteredLeads.length === 0 ? 0 : (safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredLeads.length)} of{" "}
              {filteredLeads.length} leads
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
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lead Detail & Actions Modal Popup */}
      {isLeadModalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
            onClick={() => setIsLeadModalOpen(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[88vh] w-full max-w-xl flex-col overflow-y-auto rounded-3xl border border-[#E8DFCE] bg-[#FAF7F0]/95 backdrop-blur-2xl p-5 sm:p-6 shadow-2xl animate-reveal"
            >
            {/* Selected Lead Header */}
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#14243B]/10 text-[#14243B]">
                  <User className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-[#14243B]">
                    {selectedLead.name}
                  </h3>
                  <p className="text-xs font-medium text-slate-500">
                    {selectedLead.mobile}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="relative">
                  <select
                    value={selectedLead.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as CallStatus;
                      updateLead(selectedLead.id, (prev) => ({
                        ...prev,
                        status: nextStatus,
                      }));
                      showToast(`Status updated to ${nextStatus}`);
                    }}
                    className={`appearance-none rounded-full border py-1 pl-3 pr-7 text-xs font-semibold outline-none cursor-pointer ${STATUS_STYLES[selectedLead.status]}`}
                  >
                    {SET_STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                    {selectedLead.status === "Dialed" && (
                      <option value="Dialed">Dialed</option>
                    )}
                    {selectedLead.status === "Callback" && (
                      <option value="Callback">Callback</option>
                    )}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 opacity-70" />
                </div>

                <button
                  type="button"
                  onClick={() => setIsLeadModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 transition hover:bg-white hover:text-[#14243B]"
                  aria-label="Close lead popup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Step 2 Action Selector Dropdown (shown when on Visit or Documents) */}
            {rightTab !== "details" && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-200/70 bg-amber-50/50 px-4 py-3">
                <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
                  <label
                    htmlFor="next-action-select"
                    className="text-xs font-bold text-[#14243B] whitespace-nowrap"
                  >
                    Select Option:
                  </label>
                  <div className="relative flex-1">
                    <select
                      id="next-action-select"
                      value={rightTab}
                      onChange={(e) => setRightTab(e.target.value as RightTab)}
                      className="w-full appearance-none rounded-xl border border-[#D99B26]/50 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-[#14243B] shadow-xs outline-none focus:border-[#B47B14]"
                    >
                      <option value="visit">Schedule Visit</option>
                      <option value="documents">Upload Documents</option>
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#B47B14]" />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setRightTab("details")}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-[#14243B]"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Back
                </button>
              </div>
            )}

            {/* Tab Content Area */}
            <div className="mt-4 flex-1">
              {rightTab === "documents" && (
                <div className="rounded-2xl border border-slate-200/80 bg-white/75 p-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Left: Document Checklist */}
                    <div>
                      <div className="flex items-start gap-2 mb-3">
                        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#B47B14]">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#14243B] leading-tight">
                            Document Checklist
                          </h4>
                          <p className="text-[11px] font-medium text-slate-500">
                            ({selectedLead.caseType})
                          </p>
                        </div>
                      </div>

                      <p className="mb-2 text-[11px] font-semibold text-slate-600">
                        Required Documents:
                      </p>

                      <div className="space-y-2">
                        {selectedLead.checklist.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => handleToggleChecklist(item.id)}
                            className="flex w-full items-center gap-2 text-left text-xs transition hover:opacity-80"
                          >
                            <span
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${item.checked
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : "border-slate-300 bg-white"
                                }`}
                            >
                              {item.checked && <Check className="h-2.5 w-2.5" />}
                            </span>
                            <span
                              className={`truncate ${item.checked
                                ? "font-medium text-[#14243B]"
                                : "text-slate-500"
                                }`}
                            >
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Right: Drag & Drop Upload Box */}
                    <div className="flex flex-col">
                      <div
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDragging(false);
                          handleFilesAdded(e.dataTransfer.files);
                        }}
                        className={`flex flex-1 flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition ${isDragging
                          ? "border-[#B47B14] bg-amber-50/70"
                          : "border-slate-300/90 bg-slate-50/60"
                          }`}
                      >
                        <UploadCloud className="h-7 w-7 text-[#B47B14]" />
                        <p className="mt-2 text-xs font-bold text-[#14243B]">
                          Upload Documents
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          Drag &amp; drop files here
                        </p>
                        <span className="my-1 text-[10px] text-slate-400">
                          or
                        </span>
                        <input
                          ref={fileInputRef}
                          type="file"
                          multiple
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => handleFilesAdded(e.target.files)}
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-xl bg-[#14243B] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E3352]"
                        >
                          Choose Files
                        </button>
                        <p className="mt-2 text-[10px] text-slate-400">
                          Supported: PDF, JPG, PNG (Max 10MB)
                        </p>
                      </div>

                      {selectedLead.uploadedDocs.length > 0 && (
                        <div className="mt-2.5 space-y-1.5">
                          {selectedLead.uploadedDocs.slice(0, 2).map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5 text-[11px]"
                            >
                              <span className="truncate font-medium text-[#14243B]">
                                {doc.name}
                              </span>
                              <span className="ml-2 shrink-0 text-slate-400">
                                {doc.size}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const checkedCount = selectedLead.checklist.filter(
                          (c) => c.checked
                        ).length;
                        showToast(
                          `Saved ${checkedCount}/${selectedLead.checklist.length} checklist items & ${selectedLead.uploadedDocs.length} document(s) for ${selectedLead.name}`
                        );
                      }}
                      className="flex items-center justify-center gap-2 rounded-xl bg-[#14243B] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1E3352]"
                    >
                      <Check className="h-4 w-4" />
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          `Document checklist & ${selectedLead.uploadedDocs.length} file(s) for ${selectedLead.name} sent to Admin!`
                        )
                      }
                      className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                    >
                      <Send className="h-4 w-4" />
                      Send to Admin
                    </button>
                  </div>
                </div>
              )}

              {rightTab === "details" && (
                <div className="space-y-3.5 rounded-2xl border border-slate-200/80 bg-white/75 p-4">
                  {/* Call Action Bar + Quick Status Pills */}
                  <div className="space-y-2.5 rounded-xl border border-amber-200/70 bg-amber-50/40 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {activeCallLead?.id === selectedLead.id ? (
                        <button
                          type="button"
                          onClick={() => setActiveCallLead(null)}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-rose-700"
                        >
                          <PhoneCall className="h-3.5 w-3.5 animate-pulse" />
                          End Call ({selectedLead.mobile})
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => handleCallLead(e, selectedLead)}
                          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:brightness-105"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call {selectedLead.name.split(" ")[0]}
                        </button>
                      )}

                      <div className="relative">
                        <select
                          value={selectedLead.nextAction}
                          onChange={(e) => {
                            const val = e.target.value;
                            const map: Record<
                              string,
                              { status: CallStatus; sub?: string }
                            > = {
                              "Call Again": {
                                status: "Pending",
                                sub: "(Tomorrow, 10 AM)",
                              },
                              "Call Back": {
                                status: "Callback",
                                sub: "(Today, 4 PM)",
                              },
                              "Follow Up": { status: "Dialed" },
                              "—": { status: "Completed" },
                            };
                            const chosen = map[val] || {
                              status: selectedLead.status,
                            };
                            handleSetQuickAction(
                              selectedLead.id,
                              val,
                              chosen.status,
                              chosen.sub
                            );
                          }}
                          aria-label="Next Action"
                          className="appearance-none rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs font-semibold text-[#14243B] outline-none focus:border-[#B47B14]"
                        >
                          <option value="Call Again">Next: Call Again</option>
                          <option value="Call Back">Next: Call Back</option>
                          <option value="Follow Up">Next: Follow Up</option>
                          <option value="—">Next: None (Completed)</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11px] font-semibold text-slate-500">
                        Set Status:
                      </span>
                      {SET_STATUS_OPTIONS.map((statusOption) => {
                        const active = selectedLead.status === statusOption;
                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() => {
                              updateLead(selectedLead.id, (prev) => ({
                                ...prev,
                                status: statusOption,
                              }));
                              showToast(`Marked ${selectedLead.name} as ${statusOption}`);
                            }}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${active
                              ? `${STATUS_STYLES[statusOption]} ring-1 ring-offset-1 ring-[#B47B14]/50`
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                              }`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-slate-50/90 p-2.5">
                      <span className="text-[11px] text-slate-400">Case Type</span>
                      <p className="font-semibold text-[#14243B]">
                        {selectedLead.caseType}
                      </p>
                    </div>
                    <div className="rounded-xl bg-slate-50/90 p-2.5">
                      <span className="text-[11px] text-slate-400">
                        Last Called
                      </span>
                      <p className="font-semibold text-[#14243B]">
                        {selectedLead.lastCalled}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-[11px] font-semibold text-slate-500">
                      Summary Note
                    </p>
                    <p className="rounded-xl bg-amber-50/60 border border-amber-200/60 p-2.5 text-xs text-slate-700">
                      {selectedLead.notes}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Update call note..."
                      className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-[#B47B14]"
                    />
                    <button
                      type="button"
                      onClick={handleSaveNote}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#14243B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E3352]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>

                  {selectedLead.callLogs.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-semibold text-slate-500">
                        Recent Call Logs
                      </p>
                      {selectedLead.callLogs.slice(0, 2).map((log) => (
                        <div
                          key={log.id}
                          className="rounded-xl border border-slate-200/70 bg-slate-50/60 px-3 py-2 text-[11px]"
                        >
                          <div className="flex items-center justify-between font-semibold text-[#14243B]">
                            <span>{log.time}</span>
                            <span className="text-[#B47B14]">{log.duration}</span>
                          </div>
                          <p className="mt-0.5 text-slate-500">{log.note}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Redirect Buttons: Schedule a Visit & Upload Document */}
                  <div className="grid grid-cols-2 gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => setRightTab("visit")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#CA8E1F] px-3 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      Schedule a Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setRightTab("documents")}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CA8E1F] bg-[#FAF7F0] px-3 py-2 text-xs font-semibold text-[#B47B14] transition hover:bg-[#CA8E1F]/10"
                    >
                      <UploadCloud className="h-3.5 w-3.5" />
                      Upload Document
                    </button>
                  </div>

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        handleSaveNote();
                        showToast(`Saved details for ${selectedLead.name}`);
                      }}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
                    >
                      <span>Save</span>
                    </button>
                  </div>
                </div>
              )}

              {rightTab === "visit" && (
                <form
                  onSubmit={handleSendToAdmin}
                  className="space-y-3 rounded-2xl border border-slate-200/80 bg-white/75 p-4"
                >
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                      Visit Type
                    </label>
                    <select
                      value={visitType}
                      onChange={(e) => setVisitType(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:border-[#B47B14]"
                    >
                      <option value="Office Consultation">
                        Office Consultation
                      </option>
                      <option value="Site / Property Inspection">
                        Site / Property Inspection
                      </option>
                      <option value="Court Appearance">Court Appearance</option>
                      <option value="Document Signing">Document Signing</option>
                    </select>
                  </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <div className="relative">
                  <Calendar className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="date"
                    value={visitDate}
                    onChange={(e) => setVisitDate(e.target.value)}
                    aria-label="Select Date"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2 text-[11px] text-slate-700 outline-none focus:border-[#B47B14]"
                  />
                </div>

                <div className="relative">
                  <Clock className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="time"
                    value={visitTime}
                    onChange={(e) => setVisitTime(e.target.value)}
                    aria-label="Select Time"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2 text-[11px] text-slate-700 outline-none focus:border-[#B47B14]"
                  />
                </div>

                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={visitLocation}
                    onChange={(e) => setVisitLocation(e.target.value)}
                    placeholder="Enter Location"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-8 pr-2.5 text-[11px] text-slate-700 outline-none focus:border-[#B47B14]"
                  />
                </div>
              </div>

              {/* Quick Location Presets */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-medium text-slate-500">
                  Quick Pin:
                </span>
                {[
                  "Chamber Office, Shivajinagar, Pune",
                  "District Court, Pune",
                  "High Court, Mumbai",
                ].map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setVisitLocation(loc)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-[#B47B14] hover:text-[#B47B14]"
                  >
                    {loc.split(",")[0]}
                  </button>
                ))}
              </div>

              {/* Embedded Map Preview */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <div className="flex items-center justify-between border-b border-slate-200 bg-white/90 px-3 py-1.5 text-[11px]">
                  <span className="flex items-center gap-1.5 font-semibold text-[#14243B] truncate">
                    <MapPin className="h-3.5 w-3.5 text-[#B47B14] shrink-0" />
                    <span className="truncate">
                      {visitLocation || "District Court, Pune"}
                    </span>
                  </span>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      visitLocation || "District Court, Pune"
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-2 shrink-0 font-semibold text-[#B47B14] hover:underline"
                  >
                    Open in Maps
                  </a>
                </div>
                <iframe
                  title="Visit Location Map"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    visitLocation || "District Court, Pune"
                  )}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                  className="h-40 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <Send className="h-4 w-4" />
                Send to Admin
              </button>

              {selectedLead.visits.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Scheduled Visits
                  </p>
                  {selectedLead.visits.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 p-2.5 text-xs"
                    >
                      <div className="font-semibold text-[#14243B]">
                        {v.type}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-600">
                        {v.date} • {v.time} • {v.location}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>
              )}
          </div>
        </div>
        </div>,
        document.body
      )}
    </div>
  );
}
