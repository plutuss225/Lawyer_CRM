"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchTeams } from "../lib/api";
import {
  GitBranch,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  CheckCircle2,
  Clock,
  FilePlus2,
  X,
  Pencil,
  Loader2,
} from "lucide-react";
import { apiFetch, getWorkflows, getWorkflowById, deleteWorkflow } from "../lib/api";

type FormFieldType =
  | "text"
  | "number"
  | "date"
  | "file"
  | "checkbox"
  | "select"
  | "payment";

interface StageFormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  amount?: string;
  paymentStep?: string;
}

interface WorkflowStage {
  id: string;
  name: string;
  estimatedDays: number;
  assignedRole: string;
  team_id?: string;
  formFields?: StageFormField[];
  enableApproval?: boolean;
  rejectRedirectTeam?: string;
  rejectionReasonPlaceholder?: string;
}

interface DocumentWorkflow {
  id: string;
  documentType: string;
  category: string;
  stages: WorkflowStage[];
}

const INITIAL_WORKFLOWS: DocumentWorkflow[] = [
  {
    id: "wf-1",
    documentType: "AGREEMENT TO SALE",
    category: "Real Estate Documents",
    stages: [
      { id: "s1", name: "Billing", estimatedDays: 1, assignedRole: "Account / Admin" },
      { id: "s2", name: "Quotation", estimatedDays: 1, assignedRole: "Conveyancing Team" },
      { id: "s3", name: "Draft Preparation", estimatedDays: 3, assignedRole: "Conveyancing Team" },
      { id: "s4", name: "Approval", estimatedDays: 2, assignedRole: "Court Team" },
      { id: "s5", name: "Completed", estimatedDays: 1, assignedRole: "Registration Team" },
    ],
  },
  {
    id: "wf-2",
    documentType: "WILL PROBATE",
    category: "Personal & Family Documents",
    stages: [
      { id: "s1", name: "Billing", estimatedDays: 1, assignedRole: "Account / Admin" },
      { id: "s2", name: "Draft Preparation", estimatedDays: 4, assignedRole: "Court Team" },
      { id: "s3", name: "In Review", estimatedDays: 3, assignedRole: "Court Team" },
      { id: "s4", name: "Completed", estimatedDays: 2, assignedRole: "Court Team" },
    ],
  },
];

const ROLES = [
  "Conveyancing Team",
  "Registration Team",
  "Court Team",
  "Intern",
  "Account / Admin",
];

export default function WorkflowEnginePage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const queryClient = useQueryClient();
  const { data: workflowsData, isLoading, isError, error } = useQuery({
    queryKey: ["workflows"],
    queryFn: getWorkflows,
    retry: false,
  });

  const workflows: DocumentWorkflow[] = useMemo(() => {
    const raw = Array.isArray(workflowsData)
      ? workflowsData
      : (workflowsData as any)?.data ??
        (workflowsData as any)?.workflows ??
        (workflowsData as any)?.templates ??
        (workflowsData as any)?.workflow_templates ??
        (workflowsData as any)?.items ??
        [];
    return raw.map((w: any) => ({
      id: String(w.id),
      documentType:
        w.documentType ?? w.document_type ?? w.name ?? w.title ?? "Workflow",
      category: w.category ?? w.document_category ?? "Real Estate Documents",
      stages: Array.isArray(w.stages) ? w.stages : [],
    }));
  }, [workflowsData]);
  const [documentType, setDocumentType] = useState("DEED OF CONVEYANCE");
  const [category, setCategory] = useState("Real Estate Documents");
  const [stages, setStages] = useState<WorkflowStage[]>([
    { id: "st-1", name: "Billing", estimatedDays: 1, assignedRole: "Account / Admin" },
    { id: "st-2", name: "Draft Preparation", estimatedDays: 3, assignedRole: "Conveyancing Team" },
    { id: "st-3", name: "Approval", estimatedDays: 2, assignedRole: "Court Team" },
    { id: "st-4", name: "Completed", estimatedDays: 1, assignedRole: "Registration Team" },
  ]);
  const [newStageName, setNewStageName] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const [editingWorkflowId, setEditingWorkflowId] = useState<string | null>(
    null
  );
  const [editingFormStageId, setEditingFormStageId] = useState<string | null>(
    null
  );

  const activeFormStage = stages.find((s) => s.id === editingFormStageId) ?? null;

  const addFieldToStage = (type: FormFieldType) => {
    if (!activeFormStage) return;
    const defaultLabels: Record<FormFieldType, string> = {
      text: "Text Field",
      number: "Amount / Number",
      date: "Select Date",
      file: "Upload Document",
      checkbox: "Confirmation Checkbox",
      select: "Dropdown Option",
      payment: "Payment Step (₹)",
    };
    setStages((prev) =>
      prev.map((st) =>
        st.id === activeFormStage.id
          ? {
              ...st,
              formFields: [
                ...(st.formFields ?? []),
                {
                  id: `fld-${Date.now()}`,
                  label: defaultLabels[type],
                  type,
                  required: true,
                },
              ],
            }
          : st
      )
    );
  };

  const { data: teamsData } = useQuery({
    queryKey: ["teams"],
    queryFn: () => fetchTeams(),
    retry: false,
  });

  const apiTeams = useMemo(() => {
    const raw = Array.isArray(teamsData)
      ? teamsData
      : (teamsData as any)?.teams ?? (teamsData as any)?.data ?? [];
    return Array.isArray(raw) ? raw : [];
  }, [teamsData]);

  const saveMutation = useMutation({
    mutationFn: async (wf: DocumentWorkflow) => {
      const payload = {
        ...wf,
        name: wf.documentType,
        workflow_type: "document",
        stages: wf.stages.map((s, idx) => ({
          ...s,
          stage_name: s.name,
          sequence: idx + 1,
          team_id: s.team_id || null,
        })),
      };
      if (editingWorkflowId) {
        return await apiFetch(`/api/workflow-engine/templates/${editingWorkflowId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      }
      return await apiFetch("/api/workflow-engine/templates", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    },
    onError: (err) => {
      setToast(
        `Error saving workflow: ${
          err instanceof Error ? err.message : "Request failed"
        }`
      );
      setTimeout(() => setToast(null), 4000);
    },
    onSuccess: (_data, wf) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      if (editingWorkflowId) {
        setToast(`Updated workflow "${wf.documentType}"`);
        setEditingWorkflowId(null);
      } else {
        setToast(`Created workflow "${wf.documentType}"`);
      }
      setTimeout(() => setToast(null), 2500);
    },
  });

  const handleEditWorkflow = async (wf: DocumentWorkflow) => {
    setEditingWorkflowId(wf.id);
    setDocumentType(wf.documentType);
    setCategory(wf.category);
    setStages(wf.stages);
    window.scrollTo({ top: 0, behavior: "smooth" });
    try {
      const full: any = await getWorkflowById(wf.id);
      const tpl = full?.data ?? full?.template ?? full;
      const rawStages = Array.isArray(full?.stages)
        ? full.stages
        : Array.isArray(tpl?.stages)
          ? tpl.stages
          : [];
      if (tpl) {
        setDocumentType(
          tpl.documentType ?? tpl.document_type ?? tpl.name ?? wf.documentType
        );
        setCategory(tpl.category ?? tpl.document_category ?? wf.category);
        if (rawStages.length > 0) {
          setStages(
            rawStages.map((s: any, idx: number) => ({
              id: String(s.id ?? `st-${idx}`),
              name: s.name ?? s.stage_name ?? `Stage ${idx + 1}`,
              estimatedDays: Number(s.estimatedDays ?? s.estimated_days ?? 1),
              assignedRole: s.assignedRole ?? s.assigned_role ?? s.team_name ?? "Conveyancing Team",
              team_id: s.team_id ?? undefined,
              formFields: Array.isArray(s.formFields ?? s.form_fields)
                ? (s.formFields ?? s.form_fields).map((f: any, fIdx: number) => ({
                    id: String(f.id ?? `ff-${fIdx}`),
                    name: f.name ?? f.field_name ?? "",
                    label: f.label ?? f.field_label ?? f.field_name ?? "",
                    type: f.type ?? f.field_type ?? "text",
                    required: Boolean(f.required ?? f.is_required),
                    placeholder: f.placeholder ?? "",
                    options: f.options ?? [],
                  }))
                : [],
            }))
          );
        }
      }
    } catch {
      // keep existing stages if fetch fails
    }
  };

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDeleteWorkflow = async (wf: DocumentWorkflow) => {
    setDeletingId(wf.id);
    try {
      await deleteWorkflow(wf.id);
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      if (editingWorkflowId === wf.id) setEditingWorkflowId(null);
      setToast(`Deleted workflow "${wf.documentType}"`);
      setTimeout(() => setToast(null), 2500);
    } catch (err) {
      setToast(`Error deleting workflow: ${err instanceof Error ? err.message : "Request failed"}`);
      setTimeout(() => setToast(null), 4000);
    } finally {
      setDeletingId(null);
    }
  };

  const addStage = () => {
    if (!newStageName.trim()) return;
    setStages((prev) => [
      ...prev,
      {
        id: `st-${Date.now()}`,
        name: newStageName.trim(),
        estimatedDays: 2,
        assignedRole: "Conveyancing Team",
      },
    ]);
    setNewStageName("");
  };

  const moveStage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= stages.length) return;
    const copy = [...stages];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    setStages(copy);
  };

  const handleSaveWorkflow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentType.trim() || stages.length === 0) return;
    const upperName = documentType.trim().toUpperCase();
    saveMutation.mutate({
      id: editingWorkflowId ?? `wf-${Date.now()}`,
      name: upperName,
      workflow_type: "document",
      documentType: upperName,
      category,
      stages: stages.map((s, idx) => ({
        ...s,
        stage_name: s.name,
        stage_order: idx + 1,
        sequence: idx + 1,
        order: idx + 1,
        form_fields: s.formFields ?? [],
      })) as WorkflowStage[],
    } as DocumentWorkflow);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">
            Document Workflow Engine
          </h1>
          <p className="text-xs text-slate-500">
            Create and customize stage-by-stage workflows for each document type
          </p>
        </div>
        {toast && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {toast}
          </div>
        )}
      </div>

      {/* Workflow Builder */}
      <form
        onSubmit={handleSaveWorkflow}
        className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
              Document Type
            </label>
            <input
              type="text"
              required
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              placeholder="e.g. DEED OF CONVEYANCE"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
              Document Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
            >
              <option>Real Estate Documents</option>
              <option>Legal Agreement &amp; Contracts</option>
              <option>Personal &amp; Family Documents</option>
              <option>Society &amp; Community Documents</option>
              <option>Notice &amp; Public Documents</option>
              <option>Court &amp; Legal Proceeding</option>
              <option>Financial &amp; Security Documents</option>
              <option>Other</option>
            </select>
          </div>
        </div>

        {/* Stages List */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Workflow Stages ({stages.length})
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B47B14]">
              <Clock className="h-3.5 w-3.5" />
              Total Est.{" "}
              {stages.reduce((sum, s) => sum + s.estimatedDays, 0)} Days
            </span>
          </div>

          {stages.map((st, idx) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-xs"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#CA8E1F] text-[11px] font-bold text-white">
                {idx + 1}
              </span>
              <input
                type="text"
                value={st.name}
                onChange={(e) =>
                  setStages((prev) =>
                    prev.map((item) =>
                      item.id === st.id
                        ? { ...item, name: e.target.value }
                        : item
                    )
                  )
                }
                className="flex-1 min-w-[140px] rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-[#14243B] outline-none focus:border-[#CA8E1F]"
              />
              <select
                value={
                  apiTeams.length > 0
                    ? st.team_id ??
                      String(
                        apiTeams.find(
                          (t: any) =>
                            (t.name ?? t.team_name ?? "").toLowerCase() ===
                            (st.assignedRole ?? "").toLowerCase()
                        )?.id ?? ""
                      )
                    : st.assignedRole
                }
                onChange={(e) => {
                  const val = e.target.value;
                  const matchedTeam = apiTeams.find((t: any) => String(t.id) === val);
                  setStages((prev) =>
                    prev.map((item) =>
                      item.id === st.id
                        ? {
                            ...item,
                            team_id: matchedTeam ? String(matchedTeam.id) : item.team_id,
                            assignedRole: matchedTeam ? (matchedTeam.name ?? matchedTeam.team_name ?? val) : val,
                          }
                        : item
                    )
                  );
                }}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 outline-none"
              >
                {apiTeams.length > 0 ? (
                  <>
                    <option value="">Select Team</option>
                    {apiTeams.map((t: any) => (
                      <option key={t.id} value={String(t.id)}>
                        {t.name ?? t.team_name}
                      </option>
                    ))}
                  </>
                ) : (
                  ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))
                )}
              </select>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={1}
                  value={st.estimatedDays}
                  onChange={(e) =>
                    setStages((prev) =>
                      prev.map((item) =>
                        item.id === st.id
                          ? {
                              ...item,
                              estimatedDays: Math.max(
                                1,
                                Number(e.target.value) || 1
                              ),
                            }
                          : item
                      )
                    )
                  }
                  className="w-14 rounded-lg border border-slate-200 px-2 py-1.5 text-center font-semibold outline-none"
                />
                <span className="text-slate-400">days</span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setEditingFormStageId(st.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#CA8E1F]/50 bg-[#FAF7F0] px-2.5 py-1.5 text-[11px] font-semibold text-[#B47B14] hover:bg-[#CA8E1F]/15"
                  title="Design Custom Form"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  Form ({st.formFields?.length ?? 0})
                </button>
                <button
                  type="button"
                  onClick={() => moveStage(idx, -1)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                  title="Move Up"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => moveStage(idx, 1)}
                  className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-50"
                  title="Move Down"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStages((prev) => prev.filter((item) => item.id !== st.id))
                  }
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={newStageName}
              onChange={(e) => setNewStageName(e.target.value)}
              placeholder="New stage name (e.g. Stamp Duty Payment)..."
              className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#CA8E1F]"
            />
            <button
              type="button"
              onClick={addStage}
              className="inline-flex items-center gap-1 rounded-xl border border-[#CA8E1F] bg-[#FAF7F0] px-3.5 py-2 text-xs font-semibold text-[#B47B14] hover:bg-[#CA8E1F]/10"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Stage
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2">
          {editingWorkflowId && (
            <button
              type="button"
              onClick={() => setEditingWorkflowId(null)}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancel Edit
            </button>
          )}
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14] disabled:opacity-60"
          >
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saveMutation.isPending
              ? editingWorkflowId
                ? "Updating..."
                : "Saving..."
              : editingWorkflowId
                ? "Update Workflow"
                : "Save Workflow"}
          </button>
        </div>
      </form>

      {/* Saved Workflows */}
      {mounted && isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white/75 p-6 text-center text-xs text-slate-500">
          Loading workflows...
        </div>
      )}
      {isError && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs font-semibold text-rose-700">
          Failed to load workflows:{" "}
          {error instanceof Error ? error.message : "Unknown error"}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {mounted && workflows.map((wf) => (
          <div
            key={wf.id}
            className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-5 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14]">
                  <GitBranch className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#14243B]">
                    {wf.documentType}
                  </h3>
                  <p className="text-[11px] text-slate-500">{wf.category}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="rounded-full bg-[#CA8E1F]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B47B14]">
                  {wf.stages.length} stages
                </span>
                <button
                  type="button"
                  onClick={() => handleEditWorkflow(wf)}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#CA8E1F]"
                  title="Edit Workflow"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={deletingId === wf.id}
                  onClick={() => handleDeleteWorkflow(wf)}
                  className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                  title="Delete Workflow"
                >
                  {deletingId === wf.id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              {wf.stages.map((s, i) => (
                <React.Fragment key={s.id}>
                  <span className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-[#14243B]">
                    {s.name} ({s.estimatedDays}d)
                  </span>
                  {i < wf.stages.length - 1 && (
                    <span className="text-xs text-slate-400">→</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Stage Custom Form Builder Canvas Modal */}
      {activeFormStage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          onClick={() => setEditingFormStageId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAF7F0] px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-[#14243B]">
                  Custom Form Canvas — {activeFormStage.name}
                </h3>
                <p className="text-xs text-slate-500">
                  Add and configure custom fields for this stage
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingFormStageId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-12">
              {/* Left: Field Palette */}
              <div className="md:col-span-4 space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Add Field
                </h4>
                {(
                  [
                    { type: "text", label: "+ Text Input" },
                    { type: "number", label: "+ Number / Amount" },
                    { type: "date", label: "+ Date Picker" },
                    { type: "file", label: "+ File Upload" },
                    { type: "checkbox", label: "+ Checkbox" },
                    { type: "select", label: "+ Dropdown" },
                    { type: "payment", label: "+ Payment Step & Amount" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => addFieldToStage(item.type)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs font-semibold text-[#14243B] transition hover:border-[#CA8E1F] hover:bg-[#FAF7F0]"
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Right: Live Form Canvas */}
              <div className="md:col-span-8 space-y-3 rounded-2xl border border-dashed border-[#CA8E1F]/50 bg-[#FAF7F0]/40 p-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#B47B14]">
                    Form Canvas ({activeFormStage.formFields?.length ?? 0} fields)
                  </h4>
                </div>

                {(activeFormStage.formFields ?? []).length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400">
                    Click any field type on the left to add it to this stage&apos;s
                    custom form.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {(activeFormStage.formFields ?? []).map((fld) => (
                      <div
                        key={fld.id}
                        className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                      >
                        <input
                          type="text"
                          value={fld.label}
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((st) =>
                                st.id === activeFormStage.id
                                  ? {
                                      ...st,
                                      formFields: st.formFields?.map((f) =>
                                        f.id === fld.id
                                          ? { ...f, label: e.target.value }
                                          : f
                                      ),
                                    }
                                  : st
                              )
                            )
                          }
                          className="flex-1 min-w-[140px] rounded-lg border border-slate-200 px-2.5 py-1.5 font-semibold text-[#14243B] outline-none focus:border-[#CA8E1F]"
                        />
                        <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-600">
                          {fld.type}
                        </span>
                        {fld.type === "payment" && (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              list="payment-step-suggestions"
                              placeholder="e.g. advance, court_filing"
                              value={fld.paymentStep ?? "advance"}
                              onChange={(e) =>
                                setStages((prev) =>
                                  prev.map((st) =>
                                    st.id === activeFormStage.id
                                      ? {
                                          ...st,
                                          formFields: st.formFields?.map((f) =>
                                            f.id === fld.id
                                              ? {
                                                  ...f,
                                                  paymentStep: e.target.value,
                                                }
                                              : f
                                          ),
                                        }
                                      : st
                                  )
                                )
                              }
                              className="w-36 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-[#14243B] outline-none focus:border-[#CA8E1F]"
                            />
                            <datalist id="payment-step-suggestions">
                              <option value="advance" />
                              <option value="1st_phase" />
                              <option value="phase_1" />
                              <option value="phase_2" />
                              <option value="court_filing" />
                              <option value="registration_fee" />
                              <option value="final" />
                            </datalist>
                            <input
                              type="number"
                              placeholder="₹ Amount"
                              value={fld.amount ?? ""}
                              onChange={(e) =>
                                setStages((prev) =>
                                  prev.map((st) =>
                                    st.id === activeFormStage.id
                                      ? {
                                          ...st,
                                          formFields: st.formFields?.map((f) =>
                                            f.id === fld.id
                                              ? { ...f, amount: e.target.value }
                                              : f
                                          ),
                                        }
                                      : st
                                  )
                                )
                              }
                              className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold outline-none focus:border-[#CA8E1F]"
                            />
                          </div>
                        )}
                        <label className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
                          <input
                            type="checkbox"
                            checked={fld.required}
                            onChange={(e) =>
                              setStages((prev) =>
                                prev.map((st) =>
                                  st.id === activeFormStage.id
                                    ? {
                                        ...st,
                                        formFields: st.formFields?.map((f) =>
                                          f.id === fld.id
                                            ? { ...f, required: e.target.checked }
                                            : f
                                        ),
                                      }
                                    : st
                                )
                              )
                            }
                          />
                          Required
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setStages((prev) =>
                              prev.map((st) =>
                                st.id === activeFormStage.id
                                  ? {
                                      ...st,
                                      formFields: st.formFields?.filter(
                                        (f) => f.id !== fld.id
                                      ),
                                    }
                                  : st
                              )
                            )
                          }
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#14243B]">
                      Payment Phases (
                      {(activeFormStage.formFields ?? []).filter(
                        (f) => f.type === "payment"
                      ).length}
                      )
                    </span>
                    <button
                      type="button"
                      onClick={() => addFieldToStage("payment")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#CA8E1F]/15 px-2.5 py-1 text-[11px] font-semibold text-[#B47B14] hover:bg-[#CA8E1F]/25"
                    >
                      <Plus className="h-3 w-3" />
                      Add Payment Phase
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 text-xs">
                  <label className="flex items-center gap-2 font-bold text-[#14243B]">
                    <input
                      type="checkbox"
                      checked={!!activeFormStage.enableApproval}
                      onChange={(e) =>
                        setStages((prev) =>
                          prev.map((st) =>
                            st.id === activeFormStage.id
                              ? { ...st, enableApproval: e.target.checked }
                              : st
                          )
                        )
                      }
                    />
                    Enable Approval &amp; Rejection Buttons
                  </label>
                  {activeFormStage.enableApproval && (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 pt-1">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                          Default Rejection Reason Prompt
                        </label>
                        <input
                          type="text"
                          value={
                            activeFormStage.rejectionReasonPlaceholder ??
                            "Enter reason for rejection..."
                          }
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((st) =>
                                st.id === activeFormStage.id
                                  ? {
                                      ...st,
                                      rejectionReasonPlaceholder:
                                        e.target.value,
                                    }
                                  : st
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#CA8E1F]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                          Redirect to Team on Rejection
                        </label>
                        <select
                          value={
                            activeFormStage.rejectRedirectTeam ??
                            "Conveyancing Team"
                          }
                          onChange={(e) =>
                            setStages((prev) =>
                              prev.map((st) =>
                                st.id === activeFormStage.id
                                  ? {
                                      ...st,
                                      rejectRedirectTeam: e.target.value,
                                    }
                                  : st
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 outline-none focus:border-[#CA8E1F]"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingFormStageId(null)}
                    className="rounded-xl bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                  >
                    Done Designing Form
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
