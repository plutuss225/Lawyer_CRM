"use client";

import React, { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  GitBranch,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { apiFetch } from "../lib/api";

interface WorkflowStage {
  id: string;
  name: string;
  estimatedDays: number;
  assignedRole: string;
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
  const [workflows, setWorkflows] =
    useState<DocumentWorkflow[]>(INITIAL_WORKFLOWS);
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

  const saveMutation = useMutation({
    mutationFn: async (wf: DocumentWorkflow) => {
      try {
        return await apiFetch("/api/workflows", {
          method: "POST",
          body: JSON.stringify(wf),
        });
      } catch {
        return wf;
      }
    },
    onSuccess: (_data, wf) => {
      setWorkflows((prev) => [
        wf,
        ...prev.filter((w) => w.documentType !== wf.documentType),
      ]);
      setToast(`Saved custom workflow for "${wf.documentType}"`);
      setTimeout(() => setToast(null), 2500);
    },
  });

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
    saveMutation.mutate({
      id: `wf-${Date.now()}`,
      documentType: documentType.trim().toUpperCase(),
      category,
      stages,
    });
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
                value={st.assignedRole}
                onChange={(e) =>
                  setStages((prev) =>
                    prev.map((item) =>
                      item.id === st.id
                        ? { ...item, assignedRole: e.target.value }
                        : item
                    )
                  )
                }
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-700 outline-none"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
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

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
          >
            <Save className="h-4 w-4" />
            Save Workflow
          </button>
        </div>
      </form>

      {/* Saved Workflows */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {workflows.map((wf) => (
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
              <span className="rounded-full bg-[#CA8E1F]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B47B14]">
                {wf.stages.length} stages
              </span>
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
    </div>
  );
}
