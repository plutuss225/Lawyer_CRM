"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileCheck2,
  FileEdit,
  FileUp,
  Gavel,
  Scale,
  Send,
  ShieldCheck,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { useCRM } from "../../context/CRMContext";
import { useMember } from "../../context/MemberContext";
import { CaseRecord, CourtWorkflowStatus } from "../../types/crm";

type CourtKpiFilter =
  | "all"
  | "hearings"
  | "filings"
  | "drafts"
  | "approvals"
  | "completed";

const COURT_WORKFLOW_STATUSES: CourtWorkflowStatus[] = [
  "Assigned",
  "In Progress",
  "Draft Preparation",
  "Pending Approval",
  "Changes Requested",
  "Approved",
  "Pending Filing",
  "Filed",
  "Hearing Scheduled",
  "Awaiting Court Order",
  "On Hold",
  "Completed",
];

const MONTHLY_ASSIGNMENTS_DATA = [
  { month: "Jul", assigned: 6 },
  { month: "Aug", assigned: 9 },
  { month: "Sep", assigned: 7 },
  { month: "Oct", assigned: 11 },
  { month: "Nov", assigned: 8 },
  { month: "Dec", assigned: 12 },
];

const HEARING_WORKLOAD_DATA = [
  { week: "Wk 1", hearings: 4 },
  { week: "Wk 2", hearings: 7 },
  { week: "Wk 3", hearings: 5 },
  { week: "Wk 4", hearings: 8 },
];

const chartGoldConfig = {
  value: { label: "Count", color: "#CA8E1F" },
} satisfies ChartConfig;

const chartBlueConfig = {
  value: { label: "Count", color: "#4B83E5" },
} satisfies ChartConfig;

function getWorkflowBadge(status?: CourtWorkflowStatus) {
  switch (status) {
    case "Completed":
    case "Approved":
    case "Filed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Hearing Scheduled":
    case "In Progress":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "Pending Approval":
    case "Awaiting Court Order":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "Changes Requested":
    case "On Hold":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "Pending Filing":
    case "Draft Preparation":
      return "border-amber-200 bg-amber-50 text-amber-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export default function CourtDashboard() {
  const { cases, updateCase, setSelectedCase, getAdvocateName } = useCRM();
  const {
    employees,
    currentEmployee,
    monitoredEmployeeId,
    tasks,
    activities,
    courtFilings,
    courtDrafts,
    hasPermission,
    toggleTaskStatus,
    updateCourtFilingStatus,
    submitCourtDraft,
    reviewCourtDraft,
    reviseCourtDraft,
    logCourtActivity,
  } = useMember();

  const [kpiFilter, setKpiFilter] = useState<CourtKpiFilter>("all");
  const [toast, setToast] = useState<string | null>(null);

  const [statusModalCase, setStatusModalCase] = useState<CaseRecord | null>(
    null
  );
  const [nextWorkflowStatus, setNextWorkflowStatus] =
    useState<CourtWorkflowStatus>("In Progress");

  const [isHearingModalOpen, setIsHearingModalOpen] = useState(false);
  const [hearingCaseId, setHearingCaseId] = useState("");
  const [hearingDate, setHearingDate] = useState("2027-01-09");
  const [hearingTime, setHearingTime] = useState("11:00 AM");
  const [hearingPurpose, setHearingPurpose] = useState("");

  const [isUploadDocModalOpen, setIsUploadDocModalOpen] = useState(false);
  const [uploadCaseId, setUploadCaseId] = useState("");
  const [uploadDocTitle, setUploadDocTitle] = useState("");
  const [uploadDocCategory, setUploadDocCategory] = useState<
    "Plaint / Petition" | "Affidavit" | "Evidence / Exhibit" | "Court Order"
  >("Plaint / Petition");

  const [isDraftModalOpen, setIsDraftModalOpen] = useState(false);
  const [draftCaseId, setDraftCaseId] = useState("");
  const [draftTitle, setDraftTitle] = useState("");

  const [reassignCase, setReassignCase] = useState<CaseRecord | null>(null);
  const [reassignMemberId, setReassignMemberId] = useState("emp-vaibhav");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const courtMembers = useMemo(
    () => employees.filter((e) => !e.isAdmin && e.teams.includes("court")),
    [employees]
  );

  const getEmployeeName = (id?: string) =>
    employees.find((e) => e.id === id)?.name || "Unassigned";

  // Each employee sees their own assigned data; Admin can monitor all or filter
  const scopedEmployeeId = currentEmployee.isAdmin
    ? monitoredEmployeeId
    : currentEmployee.id;

  const canViewTeamOversight =
    currentEmployee.isAdmin || hasPermission("reassign_cases");

  const myCases = useMemo(() => {
    return cases.filter(
      (c) =>
        scopedEmployeeId === "all" ||
        c.assignedCourtMemberId === scopedEmployeeId
    );
  }, [cases, scopedEmployeeId]);

  const myFilings = useMemo(() => {
    return courtFilings.filter(
      (f) => scopedEmployeeId === "all" || f.assignedToId === scopedEmployeeId
    );
  }, [courtFilings, scopedEmployeeId]);

  const myDrafts = useMemo(() => {
    return courtDrafts.filter(
      (d) =>
        scopedEmployeeId === "all" ||
        d.submittedById === scopedEmployeeId ||
        (hasPermission("approve_legal_draft") &&
          d.approvalStatus === "Pending Approval")
    );
  }, [courtDrafts, scopedEmployeeId, hasPermission]);

  const myTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.team === "court" &&
        (scopedEmployeeId === "all" || t.assignedToId === scopedEmployeeId)
    );
  }, [tasks, scopedEmployeeId]);

  const myActivities = useMemo(() => {
    return activities.filter(
      (a) =>
        a.team === "court" &&
        (scopedEmployeeId === "all" || a.employeeId === scopedEmployeeId)
    );
  }, [activities, scopedEmployeeId]);

  const upcomingHearingsList = useMemo(() => {
    return myCases
      .flatMap((c) =>
        c.hearings
          .filter((h) => h.status === "Upcoming")
          .map((h) => ({ caseRecord: c, hearing: h }))
      )
      .sort((a, b) => a.hearing.date.localeCompare(b.hearing.date));
  }, [myCases]);

  const filteredCases = useMemo(() => {
    switch (kpiFilter) {
      case "hearings":
        return myCases.filter((c) =>
          c.hearings.some((h) => h.status === "Upcoming")
        );
      case "filings":
        return myCases.filter(
          (c) => c.courtWorkflowStatus === "Pending Filing"
        );
      case "drafts":
        return myCases.filter(
          (c) =>
            c.courtWorkflowStatus === "Draft Preparation" ||
            c.courtWorkflowStatus === "Changes Requested"
        );
      case "approvals":
        return myCases.filter(
          (c) => c.courtWorkflowStatus === "Pending Approval"
        );
      case "completed":
        return myCases.filter(
          (c) =>
            c.currentStatus === "Closed" ||
            c.courtWorkflowStatus === "Completed"
        );
      default:
        return myCases;
    }
  }, [myCases, kpiFilter]);

  const kpiCounts = useMemo(
    () => ({
      assignedCases: myCases.length,
      upcomingHearings: upcomingHearingsList.length,
      pendingFilings: myFilings.filter((f) => f.status !== "Filed").length,
      draftsInProgress: myDrafts.filter(
        (d) =>
          d.approvalStatus === "Draft Preparation" ||
          d.approvalStatus === "Changes Requested"
      ).length,
      pendingApprovals: myDrafts.filter(
        (d) => d.approvalStatus === "Pending Approval"
      ).length,
      completedCases: myCases.filter(
        (c) =>
          c.currentStatus === "Closed" ||
          c.courtWorkflowStatus === "Completed"
      ).length,
    }),
    [myCases, upcomingHearingsList, myFilings, myDrafts]
  );

  const activeVsCompletedData = useMemo(
    () => [
      {
        label: "Active",
        value: myCases.filter((c) => c.currentStatus !== "Closed").length,
        fill: "#4B83E5",
      },
      {
        label: "Completed",
        value: kpiCounts.completedCases,
        fill: "#CA8E1F",
      },
    ],
    [myCases, kpiCounts.completedCases]
  );

  const filingsChartData = useMemo(
    () => [
      {
        label: "Pending",
        value: myFilings.filter((f) => f.status !== "Filed").length,
        fill: "#D97706",
      },
      {
        label: "Filed",
        value: myFilings.filter((f) => f.status === "Filed").length,
        fill: "#10B981",
      },
    ],
    [myFilings]
  );

  const courtDistributionData = useMemo(() => {
    const map = new Map<string, number>();
    myCases.forEach((c) => {
      map.set(c.court, (map.get(c.court) || 0) + 1);
    });
    return Array.from(map.entries()).map(([court, value]) => ({
      court: court.replace(" Court", ""),
      value,
    }));
  }, [myCases]);

  const categoryDistributionData = useMemo(() => {
    const map = new Map<string, number>();
    myCases.forEach((c) => {
      map.set(c.caseType, (map.get(c.caseType) || 0) + 1);
    });
    return Array.from(map.entries()).map(([category, value]) => ({
      category: category.split(" ")[0],
      value,
    }));
  }, [myCases]);

  const handleUpdateCaseStatus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusModalCase) return;
    const mappedCurrentStatus =
      nextWorkflowStatus === "Completed"
        ? "Closed"
        : nextWorkflowStatus === "Hearing Scheduled"
          ? "Hearing Scheduled"
          : nextWorkflowStatus === "Pending Filing"
            ? "Pending Filing"
            : "Active";

    updateCase({
      ...statusModalCase,
      courtWorkflowStatus: nextWorkflowStatus,
      currentStatus: mappedCurrentStatus,
    });
    logCourtActivity(
      `updated case status to ${nextWorkflowStatus}:`,
      `${statusModalCase.caseNumber} (${statusModalCase.title})`
    );
    setStatusModalCase(null);
    showToast(`Case status updated to ${nextWorkflowStatus}.`);
  };

  const handleScheduleHearing = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase =
      cases.find((c) => c.id === (hearingCaseId || myCases[0]?.id)) ?? null;
    if (!targetCase || !hearingPurpose.trim()) return;

    updateCase({
      ...targetCase,
      nextHearingDate: hearingDate,
      currentStatus: "Hearing Scheduled",
      courtWorkflowStatus: "Hearing Scheduled",
      hearings: [
        ...targetCase.hearings,
        {
          id: `h-${Date.now()}`,
          date: hearingDate,
          time: hearingTime,
          court: targetCase.court,
          whatHappened: hearingPurpose.trim(),
          nextHearingDate: hearingDate,
          requiredDocuments: [],
          status: "Upcoming",
        },
      ],
    });
    logCourtActivity(
      "scheduled hearing for",
      `${targetCase.caseNumber} on ${hearingDate}`
    );
    setHearingPurpose("");
    setIsHearingModalOpen(false);
    showToast(`Hearing scheduled for ${targetCase.caseNumber}.`);
  };

  const handleUploadCourtDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase =
      cases.find((c) => c.id === (uploadCaseId || myCases[0]?.id)) ?? null;
    if (!targetCase || !uploadDocTitle.trim()) return;

    updateCase({
      ...targetCase,
      documents: [
        ...targetCase.documents,
        {
          id: `doc-${Date.now()}`,
          name: uploadDocTitle.trim(),
          category: uploadDocCategory,
          fileName: `${uploadDocTitle.trim().replace(/\s+/g, "_")}.pdf`,
          fileSize: "1.3 MB",
          uploadedAt: "2026-12-30",
          caseId: targetCase.id,
          caseTitle: targetCase.title,
          clientName: targetCase.clientName,
          status: "Pending",
        },
      ],
    });
    logCourtActivity(
      "uploaded court document:",
      `${uploadDocTitle.trim()} (${targetCase.caseNumber})`
    );
    setUploadDocTitle("");
    setIsUploadDocModalOpen(false);
    showToast(`Document uploaded to ${targetCase.caseNumber}.`);
  };

  const handlePrepareDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetCase =
      cases.find((c) => c.id === (draftCaseId || myCases[0]?.id)) ?? null;
    if (!targetCase || !draftTitle.trim()) return;

    submitCourtDraft(targetCase.id, targetCase.caseNumber, draftTitle.trim());
    updateCase({
      ...targetCase,
      courtWorkflowStatus: "Pending Approval",
    });
    setDraftTitle("");
    setIsDraftModalOpen(false);
    showToast("Draft submitted for senior approval.");
  };

  const handleReassignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reassignCase) return;
    updateCase({
      ...reassignCase,
      assignedCourtMemberId: reassignMemberId,
    });
    logCourtActivity(
      `reassigned case to ${getEmployeeName(reassignMemberId)}:`,
      `${reassignCase.caseNumber} (${reassignCase.title})`
    );
    setReassignCase(null);
    showToast(`Case reassigned to ${getEmployeeName(reassignMemberId)}.`);
  };

  const kpiCards: Array<{
    id: CourtKpiFilter;
    label: string;
    value: number;
    icon: React.ComponentType<{ className?: string }>;
    iconBg: string;
    subtitle: string;
  }> = [
      {
        id: "all",
        label: "Assigned Cases",
        value: kpiCounts.assignedCases,
        icon: Scale,
        iconBg: "bg-slate-100 text-[#14243B]",
        subtitle: "Active & closed",
      },
      {
        id: "hearings",
        label: "Upcoming Hearings",
        value: kpiCounts.upcomingHearings,
        icon: Calendar,
        iconBg: "bg-blue-50 text-blue-600",
        subtitle: "Scheduled dates",
      },
      {
        id: "filings",
        label: "Pending Court Filings",
        value: kpiCounts.pendingFilings,
        icon: FileUp,
        iconBg: "bg-amber-50 text-[#CA8E1F]",
        subtitle: "Awaiting filing",
      },
      {
        id: "drafts",
        label: "Drafts in Progress",
        value: kpiCounts.draftsInProgress,
        icon: FileEdit,
        iconBg: "bg-orange-50 text-orange-600",
        subtitle: "Draft / Revisions",
      },
      {
        id: "approvals",
        label: "Pending Approvals",
        value: kpiCounts.pendingApprovals,
        icon: Clock,
        iconBg: "bg-purple-50 text-purple-600",
        subtitle: "Senior review",
      },
      {
        id: "completed",
        label: "Completed Cases",
        value: kpiCounts.completedCases,
        icon: CheckCircle2,
        iconBg: "bg-emerald-50 text-emerald-600",
        subtitle: "Decree / Closed",
      },
    ];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* 6 Clickable KPI Summary Cards */}
      <div className="animate-reveal-delay-1 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const isSelected = kpiFilter === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() =>
                setKpiFilter(isSelected && card.id !== "all" ? "all" : card.id)
              }
              className={`group relative overflow-hidden rounded-2xl border bg-white/65 backdrop-blur-4xl p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${isSelected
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
                {card.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-400">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Quick Actions Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#14243B]">Quick Actions</h2>
            <p className="text-xs text-slate-500">
              Court workflow actions enabled by your role permissions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setKpiFilter("all")}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F]"
            >
              <Eye className="h-3.5 w-3.5 text-[#CA8E1F]" />
              View Assigned Cases
            </button>

            {hasPermission("update_case_status") && (
              <button
                type="button"
                disabled={!myCases[0]}
                onClick={() => {
                  if (myCases[0]) {
                    setStatusModalCase(myCases[0]);
                    setNextWorkflowStatus(
                      myCases[0].courtWorkflowStatus || "In Progress"
                    );
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#CA8E1F] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14] disabled:opacity-45"
              >
                <Gavel className="h-3.5 w-3.5" />
                Update Case Status
              </button>
            )}

            {hasPermission("schedule_hearing") && (
              <button
                type="button"
                disabled={!myCases[0]}
                onClick={() => setIsHearingModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-blue-400 disabled:opacity-45"
              >
                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                Schedule Hearing
              </button>
            )}

            {hasPermission("upload_court_document") && (
              <button
                type="button"
                disabled={!myCases[0]}
                onClick={() => setIsUploadDocModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-emerald-400 disabled:opacity-45"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-600" />
                Upload Court Document
              </button>
            )}

            {hasPermission("create_draft") && (
              <button
                type="button"
                disabled={!myCases[0]}
                onClick={() => setIsDraftModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F] disabled:opacity-45"
              >
                <FileEdit className="h-3.5 w-3.5 text-[#CA8E1F]" />
                Prepare Draft
              </button>
            )}

            {hasPermission("submit_for_approval") && (
              <button
                type="button"
                disabled={!myCases[0]}
                onClick={() => setIsDraftModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1e3556] disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5 text-[#D99B26]" />
                Submit for Approval
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Senior / Admin Team Workload Strip */}
      {canViewTeamOversight && (
        <div className="rounded-2xl border border-[#D99B26]/40 bg-[#FAF7F0]/85 p-4 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#B47B14]" />
              <h3 className="text-sm font-bold text-[#14243B]">
                Court Team Workload (Senior / Admin Oversight)
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              {courtMembers.length} Court Team members
            </span>
          </div>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {courtMembers.map((member) => {
              const memberCases = cases.filter(
                (c) => c.assignedCourtMemberId === member.id
              );
              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <div className="font-bold text-[#14243B]">
                      {member.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {member.designation}
                    </div>
                  </div>
                  <div className="text-right font-bold text-[#14243B]">
                    {memberCases.length} Cases
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Row 1: My Assigned Cases + Upcoming Hearings */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. My Assigned Cases */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                My Assigned Cases
              </h3>
              <p className="text-xs text-slate-500">
                Central CRM cases assigned to{" "}
                {currentEmployee.isAdmin && scopedEmployeeId === "all"
                  ? "Court Team"
                  : currentEmployee.name}
              </p>
            </div>
            {kpiFilter !== "all" && (
              <button
                type="button"
                onClick={() => setKpiFilter("all")}
                className="text-xs font-semibold text-[#CA8E1F] hover:underline"
              >
                Show All
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {filteredCases.map((c) => {
              const workflowStatus =
                c.courtWorkflowStatus ||
                (c.currentStatus === "Closed" ? "Completed" : "Assigned");
              return (
                <div
                  key={c.id}
                  className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3.5 transition hover:border-[#C5A065]/70 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-[#B47B14]">
                        {c.caseNumber}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getWorkflowBadge(
                          workflowStatus
                        )}`}
                      >
                        {workflowStatus}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                        {c.courtPriority || "Medium"} Priority
                      </span>
                    </div>
                    <div className="mt-1 truncate text-sm font-bold text-[#14243B]">
                      {c.title}{" "}
                      <span className="font-normal text-slate-500">
                        • {c.clientName}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {c.court} • {c.caseType} • Assigned:{" "}
                      {c.assignedDate || c.filingDate} • Next Hearing:{" "}
                      <span className="font-semibold text-[#14243B]">
                        {c.nextHearingDate || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCase(c)}
                      className="rounded-lg bg-[#14243B] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1e3556]"
                    >
                      View Case
                    </button>
                    {hasPermission("update_case_status") && (
                      <button
                        type="button"
                        onClick={() => {
                          setStatusModalCase(c);
                          setNextWorkflowStatus(workflowStatus);
                        }}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#14243B] hover:border-[#CA8E1F]"
                      >
                        Status
                      </button>
                    )}
                    {hasPermission("reassign_cases") && (
                      <button
                        type="button"
                        onClick={() => {
                          setReassignCase(c);
                          setReassignMemberId(
                            c.assignedCourtMemberId || "emp-vaibhav"
                          );
                        }}
                        className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-[#B47B14] hover:bg-amber-100"
                      >
                        Reassign
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {filteredCases.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                No cases match this filter.
              </p>
            )}
          </div>
        </div>

        {/* 2. Upcoming Hearings */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                Upcoming Hearings
              </h3>
              <p className="text-xs text-slate-500">
                Court room, advocate &amp; preparation status
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700">
              {upcomingHearingsList.length} upcoming
            </span>
          </div>

          <div className="space-y-2.5">
            {upcomingHearingsList.slice(0, 5).map(({ caseRecord, hearing }) => (
              <div
                key={hearing.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#14243B]">
                    {caseRecord.title}
                  </span>
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-[#B47B14]">
                    {hearing.date} • {hearing.time}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-600">
                  {hearing.court}
                  {caseRecord.courtRoomNumber
                    ? ` (${caseRecord.courtRoomNumber})`
                    : ""}{" "}
                  • Adv. {getAdvocateName(caseRecord.assignedAdvocateId)}
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  Purpose: {hearing.whatHappened}
                </div>
              </div>
            ))}
            {upcomingHearingsList.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                No upcoming hearings scheduled.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Pending Court Filings + My Tasks + Drafts & Approvals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 3. Pending Court Filings */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <FileUp className="h-4 w-4 text-[#CA8E1F]" />
            <h3 className="text-base font-bold text-[#14243B]">
              Pending Court Filings
            </h3>
          </div>

          <div className="space-y-2.5">
            {myFilings.map((filing) => (
              <div
                key={filing.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#B47B14]">
                    {filing.caseNumber}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${filing.status === "Filed"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-800"
                      }`}
                  >
                    {filing.status}
                  </span>
                </div>
                <div className="mt-1 font-semibold text-[#14243B]">
                  {filing.documentType}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">
                  Deadline: {filing.filingDeadline} •{" "}
                  {getEmployeeName(filing.assignedToId)}
                </div>
                {filing.status !== "Filed" &&
                  hasPermission("upload_court_document") && (
                    <button
                      type="button"
                      onClick={() => {
                        updateCourtFilingStatus(filing.id, "Filed");
                        showToast(`${filing.documentType} marked as Filed.`);
                      }}
                      className="mt-2 rounded-lg bg-[#14243B] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#1e3556]"
                    >
                      Mark Filed
                    </button>
                  )}
              </div>
            ))}
          </div>
        </div>

        {/* 4. My Tasks */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-base font-bold text-[#14243B]">My Tasks</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#14243B]">
              {myTasks.filter((t) => t.status !== "Completed").length} open
            </span>
          </div>

          <div className="space-y-2.5">
            {myTasks.map((task) => {
              const done = task.status === "Completed";
              return (
                <div
                  key={task.id}
                  className="flex items-start justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
                >
                  <button
                    type="button"
                    disabled={!hasPermission("complete_task")}
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${done
                      ? "border-emerald-500 bg-emerald-500 text-white"
                      : "border-slate-300 bg-white text-transparent hover:border-[#CA8E1F]"
                      }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-semibold ${done
                        ? "text-slate-400 line-through"
                        : "text-[#14243B]"
                        }`}
                    >
                      {task.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500">
                      {task.clientName} • Due {task.dueDate}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${task.priority === "High"
                      ? "bg-rose-50 text-rose-700"
                      : "bg-amber-50 text-amber-800"
                      }`}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 5. Drafts & Approvals */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <FileCheck2 className="h-4 w-4 text-purple-600" />
            <h3 className="text-base font-bold text-[#14243B]">
              Drafts &amp; Approvals
            </h3>
          </div>

          <div className="space-y-2.5">
            {myDrafts.map((draft) => (
              <div
                key={draft.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-bold text-[#14243B]">
                    {draft.draftName}
                  </span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${draft.approvalStatus === "Approved"
                      ? "bg-emerald-50 text-emerald-700"
                      : draft.approvalStatus === "Changes Requested"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-purple-50 text-purple-700"
                      }`}
                  >
                    {draft.approvalStatus}
                  </span>
                </div>
                <div className="mt-1 text-[11px] text-slate-500">
                  {draft.caseNumber} • Senior: {draft.reviewingSenior} •{" "}
                  {draft.submittedDate}
                </div>
                {draft.correctionRemarks && (
                  <div className="mt-1.5 rounded-lg bg-rose-50/70 px-2.5 py-1 text-[11px] text-rose-700">
                    {draft.correctionRemarks}
                  </div>
                )}

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {draft.approvalStatus === "Changes Requested" &&
                    hasPermission("upload_revised_draft") && (
                      <button
                        type="button"
                        onClick={() => {
                          reviseCourtDraft(draft.id, "Revised & resubmitted.");
                          showToast("Revised draft resubmitted for approval.");
                        }}
                        className="rounded-lg bg-[#CA8E1F] px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-[#B47B14]"
                      >
                        Revise &amp; Resubmit
                      </button>
                    )}

                  {hasPermission("approve_legal_draft") &&
                    draft.approvalStatus === "Pending Approval" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            reviewCourtDraft(draft.id, "Approved");
                            showToast("Legal draft approved.");
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white hover:bg-emerald-700"
                        >
                          <ShieldCheck className="h-3 w-3" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            reviewCourtDraft(
                              draft.id,
                              "Changes Requested",
                              "Please verify prayer clause & annexures."
                            );
                            showToast("Changes requested on draft.");
                          }}
                          className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-semibold text-rose-700"
                        >
                          Request Changes
                        </button>
                      </>
                    )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 3: Recent Case Activity */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
        <div className="mb-3 flex items-center gap-2">
          <Activity className="h-4 w-4 text-blue-600" />
          <h3 className="text-base font-bold text-[#14243B]">
            Recent Case Activity
          </h3>
        </div>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          {myActivities.slice(0, 6).map((act) => (
            <div
              key={act.id}
              className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
            >
              <div className="text-[#14243B]">
                <span className="font-bold">{act.actorName}</span>{" "}
                <span className="text-slate-600">{act.action}</span>{" "}
                <span className="font-semibold">{act.target}</span>
              </div>
              <div className="mt-1 text-[10px] text-slate-400">
                {act.timestamp}
              </div>
            </div>
          ))}
          {myActivities.length === 0 && (
            <p className="col-span-full py-4 text-center text-xs text-slate-500">
              Recent court updates and hearing outcomes will appear here.
            </p>
          )}
        </div>
      </div>

      {/* Row 4: Court Team Analytics (6 Interactive Graphs) */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#CA8E1F]" />
          <h3 className="text-base font-bold text-[#14243B]">
            Court Team Analytics
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Monthly Case Assignments
            </h4>
            <ChartContainer config={chartGoldConfig} className="h-36 w-full">
              <BarChart data={MONTHLY_ASSIGNMENTS_DATA} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="assigned" fill="#CA8E1F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Active vs Completed Cases
            </h4>
            <ChartContainer config={chartBlueConfig} className="h-36 w-full">
              <BarChart data={activeVsCompletedData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {activeVsCompletedData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Upcoming Hearing Workload
            </h4>
            <ChartContainer config={chartBlueConfig} className="h-36 w-full">
              <LineChart data={HEARING_WORKLOAD_DATA} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="hearings"
                  stroke="#4B83E5"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Pending vs Completed Filings
            </h4>
            <ChartContainer config={chartGoldConfig} className="h-36 w-full">
              <BarChart data={filingsChartData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {filingsChartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Case Distribution by Court
            </h4>
            <ChartContainer config={chartBlueConfig} className="h-36 w-full">
              <BarChart data={courtDistributionData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="court" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="#4B83E5" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
            <h4 className="mb-3 text-xs font-bold text-[#14243B]">
              Case Distribution by Legal Category
            </h4>
            <ChartContainer config={chartGoldConfig} className="h-36 w-full">
              <BarChart data={categoryDistributionData} accessibilityLayer>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="category" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={24} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="value" fill="#CA8E1F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ChartContainer>
          </div>
        </div>
      </div>

      {/* Update Case Status Modal */}
      {statusModalCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUpdateCaseStatus}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Update Case Status — {statusModalCase.caseNumber}
              </h3>
              <button
                type="button"
                onClick={() => setStatusModalCase(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 text-xs">
              <label className="mb-1.5 block font-semibold text-slate-700">
                Court Workflow Status
              </label>
              <select
                value={nextWorkflowStatus}
                onChange={(e) =>
                  setNextWorkflowStatus(e.target.value as CourtWorkflowStatus)
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
              >
                {COURT_WORKFLOW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setStatusModalCase(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Update Status
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Schedule Hearing Modal */}
      {isHearingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleScheduleHearing}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Schedule Hearing
              </h3>
              <button
                type="button"
                onClick={() => setIsHearingModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Case
                </label>
                <select
                  value={hearingCaseId || myCases[0]?.id || ""}
                  onChange={(e) => setHearingCaseId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {myCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={hearingDate}
                    onChange={(e) => setHearingDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Time
                  </label>
                  <input
                    type="text"
                    required
                    value={hearingTime}
                    onChange={(e) => setHearingTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Hearing Purpose / Remarks
                </label>
                <input
                  type="text"
                  required
                  value={hearingPurpose}
                  onChange={(e) => setHearingPurpose(e.target.value)}
                  placeholder="e.g., Arguments on interim stay"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsHearingModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Save Hearing
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Court Document Modal */}
      {isUploadDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUploadCourtDoc}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Upload Court Document
              </h3>
              <button
                type="button"
                onClick={() => setIsUploadDocModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Case
                </label>
                <select
                  value={uploadCaseId || myCases[0]?.id || ""}
                  onChange={(e) => setUploadCaseId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {myCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title}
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
                  value={uploadDocTitle}
                  onChange={(e) => setUploadDocTitle(e.target.value)}
                  placeholder="e.g., Certified Order Copy"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Category
                </label>
                <select
                  value={uploadDocCategory}
                  onChange={(e) =>
                    setUploadDocCategory(
                      e.target.value as
                      | "Plaint / Petition"
                      | "Affidavit"
                      | "Evidence / Exhibit"
                      | "Court Order"
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  <option value="Plaint / Petition">Plaint / Petition</option>
                  <option value="Affidavit">Affidavit</option>
                  <option value="Evidence / Exhibit">Evidence / Exhibit</option>
                  <option value="Court Order">Court Order</option>
                </select>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsUploadDocModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Upload
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Prepare & Submit Draft Modal */}
      {isDraftModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handlePrepareDraftSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Prepare &amp; Submit Draft for Approval
              </h3>
              <button
                type="button"
                onClick={() => setIsDraftModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Case
                </label>
                <select
                  value={draftCaseId || myCases[0]?.id || ""}
                  onChange={(e) => setDraftCaseId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {myCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Draft Document Name
                </label>
                <input
                  type="text"
                  required
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  placeholder="e.g., Written_Statement_v1.docx"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsDraftModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#14243B] px-5 py-2 text-xs font-semibold text-white"
              >
                Submit for Approval
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Senior / Admin: Reassign Case Modal */}
      {reassignCase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleReassignSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Reassign Case — {reassignCase.caseNumber}
              </h3>
              <button
                type="button"
                onClick={() => setReassignCase(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 text-xs">
              <label className="mb-1.5 block font-semibold text-slate-700">
                Assign to Court Team Member
              </label>
              <select
                value={reassignMemberId}
                onChange={(e) => setReassignMemberId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
              >
                {courtMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — {m.designation}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReassignCase(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Reassign
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

