"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FileText,
  HelpCircle,
  MessageSquare,
  Paperclip,
  Play,
  Send,
  Upload,
  X,
} from "lucide-react";
import { useMember } from "../context/MemberContext";
import { TaskWorkflowStatus } from "../types/memberDashboard";

function getTaskStatusBadge(status: TaskWorkflowStatus) {
  switch (status) {
    case "Completed":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "In Progress":
      return "border-blue-200 bg-blue-50 text-blue-700";
    case "In Review":
      return "border-purple-200 bg-purple-50 text-purple-700";
    case "Clarification Requested":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Reassignment Requested":
      return "border-rose-200 bg-rose-50 text-rose-700";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export default function MyTasksPage() {
  const {
    currentEmployee,
    tasks,
    startTaskWork,
    uploadTaskFile,
    addTaskComment,
    toggleTaskChecklist,
    submitTaskForReview,
    requestTaskClarification,
    requestTaskReassignment,
  } = useMember();

  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [openTaskId, setOpenTaskId] = useState<string | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [fileInputName, setFileInputName] = useState("");
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isClarificationOpen, setIsClarificationOpen] = useState(false);
  const [clarificationText, setClarificationText] = useState("");
  const [isReassignOpen, setIsReassignOpen] = useState(false);
  const [reassignReason, setReassignReason] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const myTasks = useMemo(() => {
    if (currentEmployee.isAdmin) return tasks;
    return tasks.filter(
      (t) =>
        t.assignedToId === currentEmployee.id ||
        t.delegatedToInternId === currentEmployee.id
    );
  }, [tasks, currentEmployee]);

  const filteredTasks = useMemo(() => {
    if (statusFilter === "All") return myTasks;
    return myTasks.filter((t) => t.status === statusFilter);
  }, [myTasks, statusFilter]);

  const activeTask = useMemo(() => {
    if (!openTaskId) return null;
    return myTasks.find((t) => t.id === openTaskId) ?? null;
  }, [myTasks, openTaskId]);

  const counts = useMemo(
    () => ({
      all: myTasks.length,
      pending: myTasks.filter((t) => t.status === "Pending").length,
      inProgress: myTasks.filter((t) => t.status === "In Progress").length,
      inReview: myTasks.filter((t) => t.status === "In Review").length,
      completed: myTasks.filter((t) => t.status === "Completed").length,
    }),
    [myTasks]
  );

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask || !commentInput.trim()) return;
    addTaskComment(activeTask.id, commentInput);
    setCommentInput("");
    showToast("Comment added.");
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask || !fileInputName.trim()) return;
    uploadTaskFile(activeTask.id, fileInputName);
    setFileInputName("");
    setIsUploadOpen(false);
    showToast("File uploaded to task.");
  };

  const handleClarificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask || !clarificationText.trim()) return;
    requestTaskClarification(activeTask.id, clarificationText);
    setClarificationText("");
    setIsClarificationOpen(false);
    showToast("Clarification request sent to Team Leader / Admin.");
  };

  const handleReassignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTask || !reassignReason.trim()) return;
    requestTaskReassignment(activeTask.id, reassignReason);
    setReassignReason("");
    setIsReassignOpen(false);
    showToast("Reassignment request submitted.");
  };

  const filterPills: Array<{ id: string; label: string; count: number }> = [
    { id: "All", label: "All Tasks", count: counts.all },
    { id: "Pending", label: "Pending", count: counts.pending },
    { id: "In Progress", label: "In Progress", count: counts.inProgress },
    { id: "In Review", label: "In Review", count: counts.inReview },
    { id: "Completed", label: "Completed", count: counts.completed },
  ];

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed right-6 bottom-6 z-[60] flex items-center gap-2 rounded-xl bg-[#14243B] px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#E5A32E] to-[#C88212] text-white shadow-sm">
            <ClipboardCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#14243B]">
              My Tasks
            </h1>
            <p className="text-sm text-slate-500">
              Tasks assigned by Admin or Senior for {currentEmployee.name}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {filterPills.map((pill) => {
            const isActive = statusFilter === pill.id;
            return (
              <button
                key={pill.id}
                type="button"
                onClick={() => setStatusFilter(pill.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-[#14243B] text-white shadow-xs"
                    : "border border-slate-200/80 bg-white/80 text-slate-700 hover:bg-white"
                }`}
              >
                {pill.label} ({pill.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Task Cards Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredTasks.map((task) => {
          const totalCheck = task.checklist?.length || 0;
          const doneCheck =
            task.checklist?.filter((c) => c.completed).length || 0;

          return (
            <div
              key={task.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/75 p-5 shadow-xs backdrop-blur-2xl transition hover:border-[#C5A065]/80 hover:bg-white/95"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${getTaskStatusBadge(
                      task.status
                    )}`}
                  >
                    {task.status}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      task.priority === "High"
                        ? "bg-rose-50 text-rose-700"
                        : task.priority === "Medium"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {task.priority} Priority
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold text-[#14243B]">
                  {task.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Client / Case:{" "}
                  <span className="font-semibold text-slate-700">
                    {task.clientName}
                  </span>
                </p>

                {totalCheck > 0 && (
                  <div className="mt-2.5 text-[11px] font-medium text-emerald-700">
                    Checklist: {doneCheck}/{totalCheck} completed
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="text-[11px] text-slate-500">
                  <div>By: {task.assignedBy || "Adv. Rajesh Kumar"}</div>
                  <div className="mt-0.5 inline-flex items-center gap-1 font-semibold text-[#14243B]">
                    <Clock className="h-3 w-3 text-[#CA8E1F]" />
                    Due: {task.dueDate}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpenTaskId(task.id)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-4 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#1e3556]"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D99B26]" />
                  View
                </button>
              </div>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="col-span-full rounded-2xl border border-slate-200/80 bg-white/75 p-10 text-center text-xs text-slate-500">
            No tasks match this status filter.
          </div>
        )}
      </div>

      {/* Task Workspace Dialog Box */}
      {activeTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            {/* Dialog Header */}
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${getTaskStatusBadge(
                      activeTask.status
                    )}`}
                  >
                    {activeTask.status}
                  </span>
                  <span className="text-xs text-slate-500">
                    Reviewer:{" "}
                    <span className="font-semibold text-[#14243B]">
                      {activeTask.reviewerName || "Adv. Rajesh Kumar"}
                    </span>
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#14243B]">
                  {activeTask.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600">
                  {activeTask.description ||
                    `Complete assigned requirements for ${activeTask.clientName} before ${activeTask.dueDate}.`}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpenTaskId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Workflow Action Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              {activeTask.status === "Pending" && (
                <button
                  type="button"
                  onClick={() => {
                    startTaskWork(activeTask.id);
                    showToast("Work started — status changed to In Progress.");
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#CA8E1F] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B47B14]"
                >
                  <Play className="h-3.5 w-3.5" />
                  Start Work
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsUploadOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] hover:border-[#CA8E1F]"
              >
                <Upload className="h-3.5 w-3.5 text-blue-600" />
                Upload Files
              </button>

              <button
                type="button"
                disabled={
                  activeTask.status === "In Review" ||
                  activeTask.status === "Completed"
                }
                onClick={() => {
                  submitTaskForReview(activeTask.id);
                  showToast("Task submitted for review.");
                }}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#14243B] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#1e3556] disabled:opacity-45"
              >
                <Send className="h-3.5 w-3.5 text-[#D99B26]" />
                Submit for Review
              </button>

              <button
                type="button"
                onClick={() => setIsClarificationOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100"
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Request Clarification
              </button>

              <button
                type="button"
                onClick={() => setIsReassignOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Request Reassignment
              </button>
            </div>

            {/* Requirements Checklist */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <h3 className="mb-2.5 text-xs font-bold text-[#14243B]">
                Requirements Checklist
              </h3>
              <div className="space-y-2">
                {(activeTask.checklist && activeTask.checklist.length > 0
                  ? activeTask.checklist
                  : [
                      {
                        id: "default-1",
                        label: "Review case/document details",
                        completed: activeTask.status !== "Pending",
                      },
                    ]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleTaskChecklist(activeTask.id, item.id)}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-xs hover:bg-white"
                  >
                    <span
                      className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border ${
                        item.completed
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-slate-300 bg-white text-transparent"
                      }`}
                    >
                      <Check className="h-3 w-3" />
                    </span>
                    <span
                      className={
                        item.completed
                          ? "text-slate-400 line-through"
                          : "font-medium text-[#14243B]"
                      }
                    >
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Uploaded Files */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#14243B]">
                  <Paperclip className="h-3.5 w-3.5 text-[#CA8E1F]" />
                  Uploaded Files &amp; Drafts
                </h3>
                <span className="text-[11px] text-slate-400">
                  {(activeTask.uploadedFiles || []).length} file(s)
                </span>
              </div>
              <div className="space-y-2">
                {(activeTask.uploadedFiles || []).map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200/70 bg-white px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <FileText className="h-3.5 w-3.5 text-[#CA8E1F]" />
                      <span className="font-semibold text-[#14243B]">
                        {file.fileName}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      {file.uploadedAt}
                    </span>
                  </div>
                ))}
                {(!activeTask.uploadedFiles ||
                  activeTask.uploadedFiles.length === 0) && (
                  <p className="text-[11px] text-slate-400">
                    No files uploaded yet.
                  </p>
                )}
              </div>
            </div>

            {/* Comments & Thread */}
            <div className="mt-4 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
              <h3 className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-[#14243B]">
                <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                Progress Updates &amp; Comments
              </h3>

              <div className="mb-3 max-h-40 space-y-2 overflow-y-auto">
                {(activeTask.comments || []).map((c) => (
                  <div
                    key={c.id}
                    className={`rounded-lg p-2.5 text-xs ${
                      c.type === "clarification"
                        ? "border border-amber-200 bg-amber-50/80"
                        : c.type === "reassignment"
                          ? "border border-rose-200 bg-rose-50/80"
                          : "border border-slate-200/70 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-[#14243B]">
                        {c.author}
                      </span>
                      <span className="text-slate-400">{c.timestamp}</span>
                    </div>
                    <p className="mt-1 text-slate-700">{c.message}</p>
                  </div>
                ))}
                {(!activeTask.comments || activeTask.comments.length === 0) && (
                  <p className="text-[11px] text-slate-400">
                    No comments yet. Add a progress update below.
                  </p>
                )}
              </div>

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Add progress update or question..."
                  className="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
                <button
                  type="submit"
                  className="rounded-full bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Upload File Modal */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleUploadSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Upload Required Document / Draft
              </h3>
              <button
                type="button"
                onClick={() => setIsUploadOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 text-xs">
              <label className="mb-1.5 block font-semibold text-slate-700">
                File Name
              </label>
              <input
                type="text"
                required
                value={fileInputName}
                onChange={(e) => setFileInputName(e.target.value)}
                placeholder="e.g., Revised_Schedule_v2.pdf"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
              />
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
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Upload File
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Clarification Modal */}
      {isClarificationOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleClarificationSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Request Clarification
              </h3>
              <button
                type="button"
                onClick={() => setIsClarificationOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 text-xs">
              <label className="mb-1.5 block font-semibold text-slate-700">
                Question for Team Leader / Admin
              </label>
              <textarea
                rows={3}
                required
                value={clarificationText}
                onChange={(e) => setClarificationText(e.target.value)}
                placeholder="Describe what information or document is needed..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsClarificationOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white"
              >
                Send Request
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Request Reassignment Modal */}
      {isReassignOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleReassignSubmit}
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Request Task Reassignment
              </h3>
              <button
                type="button"
                onClick={() => setIsReassignOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 text-xs">
              <label className="mb-1.5 block font-semibold text-slate-700">
                Reason for Transfer
              </label>
              <textarea
                rows={3}
                required
                value={reassignReason}
                onChange={(e) => setReassignReason(e.target.value)}
                placeholder="Explain why this task needs to be reassigned..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsReassignOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-rose-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Submit Transfer Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
