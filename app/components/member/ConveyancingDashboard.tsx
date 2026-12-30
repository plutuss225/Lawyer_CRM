"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Eye,
  FilePlus2,
  MessageSquareWarning,
  Plus,
  ReceiptIndianRupee,
  Send,
  Upload,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useMember } from "../../context/MemberContext";
import { AssignedDocumentItem, ConveyancingDocStatus } from "../../types/memberDashboard";
import MemberSummaryCards from "./MemberSummaryCards";

function getStatusBadge(status: ConveyancingDocStatus) {
  switch (status) {
    case "Completed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Draft in Progress":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "Pending Approval":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "Correction Requested":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "Pending Quotation":
      return "border-amber-200 bg-amber-50 text-amber-800";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ConveyancingDashboard() {
  const {
    employees,
    currentEmployee,
    monitoredEmployeeId,
    documents,
    tasks,
    feedbacks,
    activities,
    hasPermission,
    createDraft,
    uploadRevisedDraft,
    submitForApproval,
    assignTaskToIntern,
    toggleTaskStatus,
    resolveFeedback,
    assignDocumentToMember,
  } = useMember();

  const [statusFilter, setStatusFilter] = useState("All");
  const [viewDoc, setViewDoc] = useState<AssignedDocumentItem | null>(null);
  const [isInternModalOpen, setIsInternModalOpen] = useState(false);
  const [isRevisedModalOpen, setIsRevisedModalOpen] = useState(false);
  const [isAssignDocModalOpen, setIsAssignDocModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Quick Action Form State
  const [selectedDocId, setSelectedDocId] = useState<string>("");
  const [internTaskTitle, setInternTaskTitle] = useState("");
  const [selectedInternId, setSelectedInternId] = useState("emp-rohan");
  const [internDueDate, setInternDueDate] = useState("2027-01-03");
  const [revisedNote, setRevisedNote] = useState("");

  // Admin Assign Document Form State
  const [assignClientName, setAssignClientName] = useState("");
  const [assignDocTitle, setAssignDocTitle] = useState("");
  const [assignCategory, setAssignCategory] = useState("Agreement to Sale");
  const [assignMemberId, setAssignMemberId] = useState("emp-tamanna");
  const [assignDeadline, setAssignDeadline] = useState("2027-01-08");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  // Scope data strictly to the logged-in member unless Admin is monitoring all/selected
  const scopedEmployeeId = currentEmployee.isAdmin
    ? monitoredEmployeeId
    : currentEmployee.id;

  const myDocuments = useMemo(() => {
    return documents.filter(
      (d) =>
        d.team === "conveyancing" &&
        (scopedEmployeeId === "all" || d.assignedToId === scopedEmployeeId)
    );
  }, [documents, scopedEmployeeId]);

  const filteredDocuments = useMemo(() => {
    if (statusFilter === "All") return myDocuments;
    return myDocuments.filter((d) => d.status === statusFilter);
  }, [myDocuments, statusFilter]);

  const myTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.team === "conveyancing" &&
        !t.delegatedToInternId &&
        (scopedEmployeeId === "all" || t.assignedToId === scopedEmployeeId)
    );
  }, [tasks, scopedEmployeeId]);

  const internTasks = useMemo(() => {
    return tasks.filter(
      (t) =>
        t.team === "conveyancing" &&
        Boolean(t.delegatedToInternId) &&
        (scopedEmployeeId === "all" ||
          t.assignedToId === scopedEmployeeId ||
          t.delegatedToInternId === scopedEmployeeId)
    );
  }, [tasks, scopedEmployeeId]);

  const myFeedbacks = useMemo(() => {
    return feedbacks.filter(
      (f) =>
        f.team === "conveyancing" &&
        (scopedEmployeeId === "all" || f.assignedToId === scopedEmployeeId)
    );
  }, [feedbacks, scopedEmployeeId]);

  const myActivities = useMemo(() => {
    return activities.filter(
      (a) =>
        a.team === "conveyancing" &&
        (scopedEmployeeId === "all" || a.employeeId === scopedEmployeeId)
    );
  }, [activities, scopedEmployeeId]);

  const upcomingDeadlines = useMemo(() => {
    return [...myDocuments]
      .filter((d) => d.status !== "Completed")
      .sort((a, b) => a.deadline.localeCompare(b.deadline));
  }, [myDocuments]);

  const summaryCounts = useMemo(
    () => ({
      assignedDocuments: myDocuments.length,
      draftsInProgress: myDocuments.filter(
        (d) => d.status === "Draft in Progress"
      ).length,
      pendingQuotations: myDocuments.filter(
        (d) => d.status === "Pending Quotation"
      ).length,
      pendingApprovals: myDocuments.filter(
        (d) => d.status === "Pending Approval"
      ).length,
      correctionRequests: myDocuments.filter(
        (d) => d.status === "Correction Requested"
      ).length,
      completedDocuments: myDocuments.filter((d) => d.status === "Completed")
        .length,
    }),
    [myDocuments]
  );

  const internEmployees = useMemo(
    () => employees.filter((e) => e.teams.includes("intern")),
    [employees]
  );

  const conveyancingMembers = useMemo(
    () =>
      employees.filter(
        (e) => !e.isAdmin && e.teams.includes("conveyancing")
      ),
    [employees]
  );

  const getEmployeeName = (id?: string) =>
    employees.find((e) => e.id === id)?.name || "Unassigned";

  const activeTargetDocId = selectedDocId || myDocuments[0]?.id || "";

  const handleAssignInternSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTargetDocId || !internTaskTitle.trim()) return;
    assignTaskToIntern(
      internTaskTitle,
      activeTargetDocId,
      selectedInternId,
      internDueDate
    );
    setInternTaskTitle("");
    setIsInternModalOpen(false);
    showToast("Task delegated to intern.");
  };

  const handleRevisedDraftSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTargetDocId) return;
    uploadRevisedDraft(activeTargetDocId, revisedNote);
    setRevisedNote("");
    setIsRevisedModalOpen(false);
    showToast("Revised draft uploaded.");
  };

  const handleAdminAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignClientName.trim() || !assignDocTitle.trim()) return;
    assignDocumentToMember({
      clientName: assignClientName,
      documentTitle: assignDocTitle,
      category: assignCategory,
      memberId: assignMemberId,
      deadline: assignDeadline,
    });
    setAssignClientName("");
    setAssignDocTitle("");
    setIsAssignDocModalOpen(false);
    showToast(`Document assigned to ${getEmployeeName(assignMemberId)}.`);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed right-6 bottom-6 z-50 flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* 6 Summary Cards */}
      <MemberSummaryCards
        counts={summaryCounts}
        activeStatusFilter={statusFilter}
        onSelectFilter={setStatusFilter}
      />

      {/* Quick Actions Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-[#14243B]">Quick Actions</h2>
            <p className="text-xs text-slate-500">
              Actions enabled according to your role permissions
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!hasPermission("view_documents") || !myDocuments[0]}
              onClick={() => myDocuments[0] && setViewDoc(myDocuments[0])}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F] disabled:opacity-45"
            >
              <Eye className="h-3.5 w-3.5 text-[#CA8E1F]" />
              View Document
            </button>

            <button
              type="button"
              disabled={!hasPermission("create_draft") || !activeTargetDocId}
              onClick={() => {
                createDraft(activeTargetDocId);
                showToast("Draft status updated to Draft in Progress.");
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#CA8E1F] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14] disabled:opacity-45"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Create Draft
            </button>

            <button
              type="button"
              disabled={
                !hasPermission("assign_intern_task") || !activeTargetDocId
              }
              onClick={() => setIsInternModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F] disabled:opacity-45"
            >
              <UserPlus className="h-3.5 w-3.5 text-blue-600" />
              Assign Task to Intern
            </button>

            <button
              type="button"
              disabled={
                !hasPermission("submit_for_approval") || !activeTargetDocId
              }
              onClick={() => {
                submitForApproval(activeTargetDocId);
                showToast("Document submitted for partner approval.");
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-purple-400 disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5 text-purple-600" />
              Submit for Approval
            </button>

            <button
              type="button"
              disabled={
                !hasPermission("upload_revised_draft") || !activeTargetDocId
              }
              onClick={() => setIsRevisedModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-emerald-400 disabled:opacity-45"
            >
              <Upload className="h-3.5 w-3.5 text-emerald-600" />
              Upload Revised Draft
            </button>

            {hasPermission("monitor_all_members") && (
              <button
                type="button"
                onClick={() => setIsAssignDocModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1e3556]"
              >
                <Plus className="h-3.5 w-3.5 text-[#D99B26]" />
                Assign Document to Member
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Admin Monitoring Strip (Visible only to Admin) */}
      {hasPermission("monitor_all_members") && (
        <div className="rounded-2xl border border-[#D99B26]/40 bg-[#FAF7F0]/85 p-4 shadow-xs">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#B47B14]" />
              <h3 className="text-sm font-bold text-[#14243B]">
                Team Workload Monitor (Admin View)
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-500">
              {conveyancingMembers.length} active Conveyancing members
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {conveyancingMembers.map((member) => {
              const mDocs = documents.filter(
                (d) => d.assignedToId === member.id && d.team === "conveyancing"
              );
              const mPending = mDocs.filter(
                (d) => d.status !== "Completed"
              ).length;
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
                  <div className="text-right">
                    <div className="font-bold text-[#14243B]">
                      {mDocs.length} Docs
                    </div>
                    <div className="text-[11px] text-[#CA8E1F]">
                      {mPending} active
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Row 1: My Assigned Documents + My Tasks */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. My Assigned Documents */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">
                My Assigned Documents
              </h3>
              <p className="text-xs text-slate-500">
                {statusFilter === "All"
                  ? "All conveyancing documents assigned to you"
                  : `Filtered by: ${statusFilter}`}
              </p>
            </div>
            {statusFilter !== "All" && (
              <button
                type="button"
                onClick={() => setStatusFilter("All")}
                className="text-xs font-semibold text-[#CA8E1F] hover:underline"
              >
                Show All
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {filteredDocuments.map((doc) => (
              <div
                key={doc.id}
                className="flex flex-col gap-2.5 rounded-xl border border-slate-200/80 bg-white/80 p-3.5 transition hover:border-[#C5A065]/70 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-[#B47B14]">
                      {doc.caseNumber}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${getStatusBadge(
                        doc.status
                      )}`}
                    >
                      {doc.status}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-sm font-bold text-[#14243B]">
                    {doc.documentTitle}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Client: <span className="font-medium">{doc.clientName}</span>{" "}
                    • Due: {doc.deadline}
                    {currentEmployee.isAdmin &&
                      ` • Assignee: ${getEmployeeName(doc.assignedToId)}`}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setViewDoc(doc)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#14243B] hover:border-[#CA8E1F]"
                  >
                    View
                  </button>
                  {hasPermission("create_draft") &&
                    doc.status === "Assigned" && (
                      <button
                        type="button"
                        onClick={() => {
                          createDraft(doc.id);
                          showToast("Draft started.");
                        }}
                        className="rounded-lg bg-[#CA8E1F] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B47B14]"
                      >
                        Draft
                      </button>
                    )}
                  {hasPermission("submit_for_approval") &&
                    (doc.status === "Draft in Progress" ||
                      doc.status === "Correction Requested") && (
                      <button
                        type="button"
                        onClick={() => {
                          submitForApproval(doc.id);
                          showToast("Submitted for approval.");
                        }}
                        className="rounded-lg bg-[#14243B] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#1e3556]"
                      >
                        Submit
                      </button>
                    )}
                </div>
              </div>
            ))}

            {filteredDocuments.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                No documents found for this filter.
              </p>
            )}
          </div>
        </div>

        {/* 2. My Tasks */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-[#14243B]">My Tasks</h3>
              <p className="text-xs text-slate-500">
                Complete tasks directly or review priorities
              </p>
            </div>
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
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
                >
                  <button
                    type="button"
                    disabled={!hasPermission("complete_task")}
                    onClick={() => toggleTaskStatus(task.id)}
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                      done
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-slate-300 bg-white text-transparent hover:border-[#CA8E1F]"
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`font-semibold ${
                        done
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
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      task.priority === "High"
                        ? "bg-rose-50 text-rose-700"
                        : task.priority === "Medium"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
            {myTasks.length === 0 && (
              <p className="py-8 text-center text-xs text-slate-500">
                No direct tasks assigned.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Row 2: Intern Task Assignments + Quotation & Payment Status + Draft Approval Tracker */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 3. Intern Task Assignments */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserPlus className="h-4 w-4 text-[#CA8E1F]" />
              <h3 className="text-base font-bold text-[#14243B]">
                Intern Task Assignments
              </h3>
            </div>
            {hasPermission("assign_intern_task") && (
              <button
                type="button"
                onClick={() => setIsInternModalOpen(true)}
                className="text-xs font-semibold text-[#CA8E1F] hover:underline"
              >
                + Delegate
              </button>
            )}
          </div>

          <div className="space-y-2.5">
            {internTasks.map((t) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#14243B]">
                    {getEmployeeName(t.delegatedToInternId)}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      t.status === "Completed"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 font-medium text-slate-700">{t.title}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  {t.clientName} • Due {t.dueDate}
                </p>
              </div>
            ))}
            {internTasks.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">
                No tasks delegated to interns yet.
              </p>
            )}
          </div>
        </div>

        {/* 4. Quotation and Payment Status */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <ReceiptIndianRupee className="h-4 w-4 text-[#CA8E1F]" />
            <h3 className="text-base font-bold text-[#14243B]">
              Quotation &amp; Payment Status
            </h3>
          </div>

          <div className="space-y-2.5">
            {myDocuments.slice(0, 5).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-[#14243B]">
                    {doc.clientName}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {doc.category}
                  </div>
                </div>
                <div className="ml-2 shrink-0 text-right">
                  <div className="font-bold text-[#14243B]">
                    {formatINR(doc.quotationAmount || 0)}
                  </div>
                  <span
                    className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      doc.paymentStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700"
                        : doc.paymentStatus === "Partial"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-rose-50 text-rose-700"
                    }`}
                  >
                    {doc.paymentStatus || "Pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Draft Approval Tracker */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <ClipboardCheck className="h-4 w-4 text-purple-600" />
            <h3 className="text-base font-bold text-[#14243B]">
              Draft Approval Tracker
            </h3>
          </div>

          <div className="space-y-3">
            {myDocuments.slice(0, 4).map((doc) => {
              const stagePct =
                doc.approvalStage === "Approved"
                  ? 100
                  : doc.approvalStage === "Client Approval"
                    ? 75
                    : doc.approvalStage === "Internal Review"
                      ? 55
                      : 25;
              return (
                <div
                  key={doc.id}
                  className="rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-[#14243B]">
                      {doc.clientName} — {doc.category}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold text-[#B47B14]">
                      {doc.approvalStage || "Drafting"}
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#CA8E1F] to-[#4B83E5]"
                      style={{ width: `${stagePct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 3: Client Feedback & Corrections + Upcoming Deadlines + Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 6. Client Feedback and Corrections */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <MessageSquareWarning className="h-4 w-4 text-rose-600" />
            <h3 className="text-base font-bold text-[#14243B]">
              Client Feedback &amp; Corrections
            </h3>
          </div>

          <div className="space-y-2.5">
            {myFeedbacks.map((fb) => (
              <div
                key={fb.id}
                className={`rounded-xl border p-3 text-xs ${
                  fb.resolved
                    ? "border-slate-200/70 bg-slate-50/70"
                    : "border-rose-200 bg-rose-50/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#14243B]">
                    {fb.clientName}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {fb.requestedAt}
                  </span>
                </div>
                <p className="mt-1 text-[11px] font-medium text-slate-600">
                  {fb.documentTitle}
                </p>
                <p className="mt-1 text-[11px] text-slate-700">{fb.comment}</p>
                {!fb.resolved && hasPermission("upload_revised_draft") && (
                  <button
                    type="button"
                    onClick={() => {
                      resolveFeedback(fb.id);
                      showToast("Feedback marked as resolved.");
                    }}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-emerald-700 border border-emerald-200 hover:bg-emerald-50"
                  >
                    <Check className="h-3 w-3" />
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
            {myFeedbacks.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">
                No client correction requests.
              </p>
            )}
          </div>
        </div>

        {/* 7. Upcoming Deadlines */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#CA8E1F]" />
            <h3 className="text-base font-bold text-[#14243B]">
              Upcoming Deadlines
            </h3>
          </div>

          <div className="space-y-2.5">
            {upcomingDeadlines.slice(0, 5).map((doc) => (
              <div
                key={doc.id}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/80 p-3 text-xs"
              >
                <div className="min-w-0">
                  <div className="truncate font-bold text-[#14243B]">
                    {doc.documentTitle}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {doc.clientName}
                  </div>
                </div>
                <span className="ml-2 inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#B47B14]">
                  <AlertTriangle className="h-3 w-3" />
                  {doc.deadline}
                </span>
              </div>
            ))}
            {upcomingDeadlines.length === 0 && (
              <p className="py-6 text-center text-xs text-slate-500">
                All deadlines completed!
              </p>
            )}
          </div>
        </div>

        {/* 8. Recent Activity */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-5 shadow-xs">
          <div className="mb-4 flex items-center gap-2">
            <Activity className="h-4 w-4 text-blue-600" />
            <h3 className="text-base font-bold text-[#14243B]">
              Recent Activity
            </h3>
          </div>

          <div className="space-y-2.5">
            {myActivities.slice(0, 5).map((act) => (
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
              <p className="py-6 text-center text-xs text-slate-500">
                No recent activity.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* View Document Modal */}
      {viewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold text-[#B47B14]">
                  {viewDoc.caseNumber} • {viewDoc.category}
                </span>
                <h3 className="text-base font-bold text-[#14243B]">
                  {viewDoc.documentTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewDoc(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Client</span>
                <span className="font-semibold text-[#14243B]">
                  {viewDoc.clientName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned By</span>
                <span className="font-semibold text-[#14243B]">
                  {viewDoc.assignedBy}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-semibold text-[#14243B]">
                  {viewDoc.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Deadline</span>
                <span className="font-semibold text-[#14243B]">
                  {viewDoc.deadline}
                </span>
              </div>
              {viewDoc.draftNotes && (
                <div className="rounded-xl bg-slate-50 p-3 text-slate-700">
                  <span className="font-semibold text-[#14243B]">Notes: </span>
                  {viewDoc.draftNotes}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setViewDoc(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Task to Intern Modal */}
      {isInternModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAssignInternSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Assign Task to Intern
              </h3>
              <button
                type="button"
                onClick={() => setIsInternModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Related Document
                </label>
                <select
                  value={activeTargetDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {myDocuments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.clientName} — {d.category}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Intern
                </label>
                <select
                  value={selectedInternId}
                  onChange={(e) => setSelectedInternId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {internEmployees.map((intern) => (
                    <option key={intern.id} value={intern.id}>
                      {intern.name} ({intern.designation})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Task Instruction
                </label>
                <input
                  type="text"
                  required
                  value={internTaskTitle}
                  onChange={(e) => setInternTaskTitle(e.target.value)}
                  placeholder="e.g., Compile Index-II & society NOC annexures"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Due Date
                </label>
                <input
                  type="date"
                  value={internDueDate}
                  onChange={(e) => setInternDueDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsInternModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Assign Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Revised Draft Modal */}
      {isRevisedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleRevisedDraftSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Upload Revised Draft
              </h3>
              <button
                type="button"
                onClick={() => setIsRevisedModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Document
                </label>
                <select
                  value={activeTargetDocId}
                  onChange={(e) => setSelectedDocId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {myDocuments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.clientName} — {d.documentTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Revision Summary
                </label>
                <textarea
                  rows={3}
                  required
                  value={revisedNote}
                  onChange={(e) => setRevisedNote(e.target.value)}
                  placeholder="Describe the changes made in this revision..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsRevisedModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Upload Revision
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Admin: Assign Document to Member Modal */}
      {isAssignDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleAdminAssignSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Assign Document to Member
              </h3>
              <button
                type="button"
                onClick={() => setIsAssignDocModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Assign To (Conveyancing Team)
                </label>
                <select
                  value={assignMemberId}
                  onChange={(e) => setAssignMemberId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                >
                  {conveyancingMembers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} — {m.designation}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Client Name
                </label>
                <input
                  type="text"
                  required
                  value={assignClientName}
                  onChange={(e) => setAssignClientName(e.target.value)}
                  placeholder="e.g., Suresh Kulkarni"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Document Title
                </label>
                <input
                  type="text"
                  required
                  value={assignDocTitle}
                  onChange={(e) => setAssignDocTitle(e.target.value)}
                  placeholder="e.g., Partition Deed — Koregaon Park"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={assignCategory}
                    onChange={(e) => setAssignCategory(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="Agreement to Sale">Agreement to Sale</option>
                    <option value="Gift Deed">Gift Deed</option>
                    <option value="Lease Deed">Lease Deed</option>
                    <option value="Leave & License">Leave &amp; License</option>
                    <option value="Release Deed">Release Deed</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Deadline
                  </label>
                  <input
                    type="date"
                    value={assignDeadline}
                    onChange={(e) => setAssignDeadline(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAssignDocModalOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#14243B] px-5 py-2 text-xs font-semibold text-white"
              >
                Assign Document
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
