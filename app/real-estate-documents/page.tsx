"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getWorkflows, getWorkflowById, getClientsByWorkflow } from "../lib/api";
import DocumentClientDetailDialog, { DocBuildStage, EditClientDialog, HoldReasonDialog } from "../components/DocumentClientDetailDialog";
import { getStagesForCategory, getStageStyle } from "../data/documentProcessStages";
import {
  Search,
  Folder,
  ChevronRight,
  CreditCard,
  FileText,
  PenLine,
  CheckCircle2,
  Eye,
  PauseCircle,
  Plus,
  Phone,
  Mail,
  Pencil,
  MoreVertical,
  Home,
  Users,
  Calendar,
  X,
} from "lucide-react";

type BuildStage = string;

interface ClientDocCard {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  stage: BuildStage;
  stageStatus?: string;
  assignedTo?: string;
  assignedEmployeeName?: string;
  assignedTeamName?: string;
  docCategory: string;
  docCount: number;
  createdAt: string;
}

const DOCUMENT_CATEGORIES = [
  "AFFIDAVIT",
  "AGREEMENT TO SALE",
  "APPEAL SAKHAR SANKUL",
  "APPLICATION",
  "CANCELLATION DEED",
  "CASCADE SOCIETY",
  "CONFIRMATION DEED",
  "CONTRACT AGREEMENT",
  "CORRECTION DEED",
  "DEED OF APARTMENT",
  "DEED OF ASSIGNMENT",
  "DEED OF CONVEYANCE",
  "DEED OF DECLARATION",
  "DEED OF TRANSFER",
  "DEVELOPMENT AGREEMENT",
  "DOCUMENT REVIEW",
  "EXCHANGE DEED",
  "FIRST SALE - AGREEMENT TO SALE",
  "FRANCHISE AGREEMENT",
  "GIFT DEED",
];

const STAGE_TABS: Array<{
  label: BuildStage;
  count: number;
  icon: React.ComponentType<{ className?: string }>;
  badgeClass: string;
  dotClass: string;
}> = [
  {
    label: "Billing",
    count: 5,
    icon: CreditCard,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Quotation",
    count: 8,
    icon: FileText,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Draft Preparation",
    count: 12,
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Approval",
    count: 7,
    icon: CheckCircle2,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "In Review",
    count: 6,
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Completed",
    count: 18,
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  {
    label: "Hold",
    count: 2,
    icon: PauseCircle,
    badgeClass: "bg-orange-50 text-orange-700",
    dotClass: "bg-orange-500",
  },
  {
    label: "Hold by Client",
    count: 2,
    icon: PauseCircle,
    badgeClass: "bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
];

const CLIENTS_DATA: ClientDocCard[] = [
  {
    id: "c-1",
    name: "Pratik Shinde",
    initials: "PS",
    phone: "+91 98765 43210",
    email: "pratik.shinde@gmail.com",
    stage: "Billing",
    docCategory: "AGREEMENT TO SALE",
    docCount: 1,
    createdAt: "10 Oct 2026",
  },
  {
    id: "c-2",
    name: "Amruta Sawant",
    initials: "AS",
    phone: "+91 87654 32109",
    email: "amruta.sawant@gmail.com",
    stage: "Quotation",
    docCategory: "DEED OF CONVEYANCE",
    docCount: 8,
    createdAt: "08 Oct 2026",
  },
  {
    id: "c-3",
    name: "Deepak Patil",
    initials: "DP",
    phone: "+91 97654 32100",
    email: "deepak.patil@gmail.com",
    stage: "Draft Preparation",
    docCategory: "DEVELOPMENT AGREEMENT",
    docCount: 15,
    createdAt: "05 Oct 2026",
  },
  {
    id: "c-4",
    name: "Sneha Gaikwad",
    initials: "SG",
    phone: "+91 98234 56789",
    email: "sneha.gaikwad@gmail.com",
    stage: "Approval",
    docCategory: "DEED OF APARTMENT",
    docCount: 6,
    createdAt: "03 Oct 2026",
  },
  {
    id: "c-5",
    name: "Rohit Kale",
    initials: "RK",
    phone: "+91 99321 65478",
    email: "rohit.kale@gmail.com",
    stage: "In Review",
    docCategory: "AFFIDAVIT",
    docCount: 10,
    createdAt: "01 Oct 2026",
  },
  {
    id: "c-6",
    name: "Meena Joshi",
    initials: "MJ",
    phone: "+91 91234 56780",
    email: "meena.joshi@gmail.com",
    stage: "Hold by Client",
    docCategory: "GIFT DEED",
    docCount: 7,
    createdAt: "29 Sep 2026",
  },
];

export default function RealEstateDocumentsPage() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [docSearch, setDocSearch] = useState("");
  const [clientSearch, setClientSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [activeStage, setActiveStage] = useState<BuildStage | "All">("All");
  const [clients, setClients] = useState<ClientDocCard[]>(CLIENTS_DATA);
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [editingClient, setEditingClient] = useState<ClientDocCard | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
  const [holdTarget, setHoldTarget] = useState<{ client: ClientDocCard; holdType: "Hold" | "Hold by Client" } | null>(null);

  const { data: workflowsData } = useQuery({
    queryKey: ["workflows"],
    queryFn: getWorkflows,
    retry: false,
  });

  const apiWorkflows = useMemo(() => {
    const raw = Array.isArray(workflowsData)
      ? workflowsData
      : (workflowsData as any)?.data ??
        (workflowsData as any)?.templates ??
        (workflowsData as any)?.workflows ??
        [];
    return raw.map((w: any) => ({
      id: String(w.id),
      name: w.documentType ?? w.document_type ?? w.name ?? w.title ?? "Workflow",
      stages: Array.isArray(w.stages)
        ? w.stages.map((s: any) => s.name ?? s.stage_name ?? String(s))
        : [],
    }));
  }, [workflowsData]);

  const matchedWorkflow = useMemo(() => {
    if (selectedCategory === "All") return null;
    return (
      apiWorkflows.find(
        (w: any) => w.name.toLowerCase() === selectedCategory.toLowerCase()
      ) ?? null
    );
  }, [apiWorkflows, selectedCategory]);

  const { data: fullWorkflowData } = useQuery({
    queryKey: ["workflow-detail", matchedWorkflow?.id],
    queryFn: () => getWorkflowById(matchedWorkflow!.id),
    enabled: Boolean(matchedWorkflow?.id),
    retry: false,
  });

  const { data: clientsByWorkflowData } = useQuery({
    queryKey: ["clients-by-workflow", matchedWorkflow?.id],
    queryFn: () =>
      getClientsByWorkflow(
        matchedWorkflow?.id ? { workflow_template_id: matchedWorkflow.id } : undefined
      ),
    enabled: mounted,
    retry: false,
  });

  const apiClients: ClientDocCard[] = useMemo(() => {
    const raw = Array.isArray(clientsByWorkflowData)
      ? clientsByWorkflowData
      : (clientsByWorkflowData as any)?.data ??
        (clientsByWorkflowData as any)?.clients ??
        [];
    if (!Array.isArray(raw)) return [];
    return raw.map((c: any) => {
      const name = c.client_name ?? c.name ?? "Client";
      const initials = name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p: string) => p[0]?.toUpperCase() ?? "")
        .join("") || "CL";
      return {
        id: String(c.id ?? c.client_id ?? c.workflow_instance_id ?? Math.random()),
        name,
        initials,
        phone: c.mobile_number ?? c.phone ?? "",
        email: c.email ?? "",
        stage: (c.current_stage_name ?? c.stage ?? "Documents Pending") as BuildStage,
        stageStatus: c.current_stage_status ?? c.stage_status ?? undefined,
        assignedTo: c.assigned_to_name ?? c.assigned_to ?? undefined,
        assignedEmployeeName: c.assigned_employee_name ?? undefined,
        assignedTeamName: c.assigned_team_name ?? undefined,
        docCategory: c.workflow_name ?? c.document_type ?? selectedCategory,
        docCount: Number(c.docCount ?? 0),
        createdAt: c.created_at
          ? new Date(c.created_at).toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "",
      };
    });
  }, [clientsByWorkflowData, selectedCategory]);

  const activeClientsList = mounted && clientsByWorkflowData ? apiClients : clients;
  const selectedClient = useMemo(
    () => activeClientsList.find((cl) => cl.id === selectedClientId) ?? null,
    [activeClientsList, selectedClientId]
  );

  const selectedWorkflowStages: string[] = useMemo(() => {
    const tpl =
      (fullWorkflowData as any)?.data ??
      (fullWorkflowData as any)?.template ??
      fullWorkflowData;
    const rawStages = tpl?.stages;
    if (Array.isArray(rawStages) && rawStages.length > 0) {
      return [...rawStages]
        .sort(
          (a: any, b: any) =>
            Number(a.stage_order ?? a.sequence ?? 0) -
            Number(b.stage_order ?? b.sequence ?? 0)
        )
        .map((s: any) => s.stage_name ?? s.name ?? String(s));
    }
    return matchedWorkflow?.stages ?? [];
  }, [fullWorkflowData, matchedWorkflow]);
  const sidebarCategories = useMemo(() => {
    if (mounted && apiWorkflows.length > 0) {
      return apiWorkflows.map((w: any) => w.name as string);
    }
    return DOCUMENT_CATEGORIES;
  }, [mounted, apiWorkflows]);

  const filteredCategories = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return sidebarCategories.filter((c: string) => !q || c.toLowerCase().includes(q));
  }, [docSearch, sidebarCategories]);

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase();
    return activeClientsList.filter((c) => {
      const matchesStage = activeStage === "All" || c.stage === activeStage;
      const matchesCat =
        selectedCategory === "All" ||
        c.docCategory.toLowerCase() === selectedCategory.toLowerCase();
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.phone.includes(q);
      return matchesStage && matchesCat && matchesSearch;
    });
  }, [activeClientsList, activeStage, selectedCategory, clientSearch]);

  return (
    <div className="space-y-5">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">
            Clients &amp; Documents
          </h1>
          <p className="text-xs text-slate-500">
            Manage your documents and clients efficiently
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("All");
              setActiveStage("All");
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-[#14243B] shadow-2xs"
          >
            <Home className="h-3.5 w-3.5 text-[#CA8E1F]" />
            All Documents
            <span className="rounded-full bg-[#CA8E1F] px-1.5 py-0.5 text-[10px] font-bold text-white">
              52
            </span>
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <Users className="h-3.5 w-3.5 text-[#CA8E1F]" />
            All Clients
          </button>

          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-medium text-slate-700"
          >
            <Calendar className="h-3.5 w-3.5 text-[#CA8E1F]" />
            Last 6 Months
          </button>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={clientSearch}
              onChange={(e) => setClientSearch(e.target.value)}
              placeholder="Search clients..."
              className="w-44 rounded-full border border-slate-200 bg-white/80 backdrop-blur-md py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#CA8E1F]"
            />
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Sidebar: Document Categories */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-2xl p-4 shadow-xs h-fit">
          <button type="button" onClick={() => setMobileCatsOpen((prev) => !prev)} className="flex w-full items-center justify-between pb-3 lg:pointer-events-none">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#CA8E1F] text-white">
                <FileText className="h-3.5 w-3.5" />
              </div>
              <span className="text-xs font-bold text-[#14243B]">
                Document Categories
              </span>
            </div>
            <span className="text-[10px] font-semibold text-slate-400">
              Total 52 Documents
            </span>
          <span className="ml-1 text-xs font-bold text-[#B47B14] lg:hidden"><ChevronRight className={`h-4 w-4 transition-transform ${mobileCatsOpen ? "-rotate-90" : "rotate-90"}`} /></span></button><div className={mobileCatsOpen ? "block lg:block" : "hidden lg:block"}>

          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={docSearch}
              onChange={(e) => setDocSearch(e.target.value)}
              placeholder="Search documents..."
              className="w-full rounded-xl border border-slate-200 bg-white/80 py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#CA8E1F]"
            />
          </div>

          <div className="max-h-[460px] space-y-0.5 overflow-y-auto pr-1">
            <button
              type="button"
              onClick={() => { setSelectedCategory("All"); setMobileCatsOpen(false); }}
              className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[11px] font-bold transition ${
                selectedCategory === "All"
                  ? "bg-[#CA8E1F]/15 text-[#B47B14]"
                  : "text-slate-700 hover:bg-white/80"
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Folder className="h-3.5 w-3.5 shrink-0 text-[#CA8E1F]" />
                <span className="truncate">ALL DOCUMENTS</span>
              </span>
              <span className="ml-auto flex items-center gap-1"><span className="rounded-full bg-[#CA8E1F]/15 px-1.5 py-0.5 text-[10px] font-bold text-[#B47B14]">{activeClientsList.length}</span><ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" /></span>
            </button>
            {filteredCategories.map((cat: string) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => { setSelectedCategory(isSelected ? "All" : cat); setActiveStage("All"); setMobileCatsOpen(false); }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                    isSelected
                      ? "bg-[#CA8E1F]/15 text-[#B47B14]"
                      : "text-slate-700 hover:bg-white/80"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Folder className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span className="truncate">{cat}</span>
                  </span>
                  <span className="ml-auto flex items-center gap-1"><span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">{activeClientsList.filter((cl) => cl.docCategory.toLowerCase() === cat.toLowerCase()).length}</span><ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" /></span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => { setSelectedCategory("All"); setMobileCatsOpen(false); }}
            className="mt-3 w-full rounded-xl border border-slate-200 bg-white/80 py-2 text-xs font-semibold text-[#14243B] hover:border-[#CA8E1F]"
          >
            + View More (32)
          </button>
        </div>

        {/* Right Area: Connected Folder Tabs + Content Box */}
        </div>
        <div className="lg:col-span-9">
          {/* Connected Folder-Style Stage Tabs */}
          <div className="flex flex-wrap items-end gap-1 rounded-t-2xl bg-slate-100/75 px-2 pt-2 backdrop-blur-md">
            {(mounted && selectedCategory !== "All" && selectedWorkflowStages.length > 0
              ? selectedWorkflowStages.map((s: string) => ({
                  label: s as BuildStage,
                  icon: FileText,
                  badgeClass: "bg-amber-50 text-amber-800",
                  dotClass: "bg-amber-500",
                }))
              : getStagesForCategory(selectedCategory)
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = activeStage === tab.label;
              const actualCount = activeClientsList.filter(
                (c) =>
                  c.stage === tab.label &&
                  (selectedCategory === "All" ||
                    c.docCategory.toLowerCase() === selectedCategory.toLowerCase())
              ).length;
              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() =>
                    setActiveStage(isActive ? "All" : tab.label)
                  }
                  className={`relative flex flex-col items-center rounded-t-2xl px-3.5 py-2.5 text-xs font-semibold transition ${
                    isActive
                      ? "bg-gradient-to-b from-[#E6B85C]/60 via-[#F5E0B5]/70 to-white/95 text-[#14243B] shadow-2xs"
                      : "text-slate-600 hover:bg-white/40 hover:text-[#14243B]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <Icon
                      className={`h-3.5 w-3.5 ${
                        isActive ? "text-[#CA8E1F]" : "text-slate-400"
                      }`}
                    />
                    <span>
                      {tab.label} ({actualCount})
                    </span>
                  </span>
                  {isActive && (
                    <span className="mt-1.5 h-0.5 w-8 rounded-full bg-[#CA8E1F]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Connected Content Box */}
          <div className="space-y-4 rounded-b-2xl rounded-tr-2xl border border-t-0 border-slate-200/80 bg-white/85 backdrop-blur-2xl p-5 shadow-xs">
            {/* Clients Subheader */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-[#14243B]">
                Clients ({filteredClients.length})
              </h2>
              <div className="flex items-center gap-2.5">
                <select className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none">
                  <option>Sort by: Latest First</option>
                  <option>Sort by: Name (A-Z)</option>
                </select>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-[#B47B14]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Client
                </button>
              </div>
            </div>

          {/* 2-Column Client Cards Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredClients.map((client, idx) => {
              const stageMeta = getStageStyle(client.stage);
              return (
                <div
                  key={`${client.id}-${idx}`} onClick={() => setSelectedClientId(client.id)} className="cursor-pointer rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-2xl p-4 shadow-xs transition hover:border-[#CA8E1F]/60 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FAF7F0] border border-[#E8DFCE] text-sm font-bold text-[#B47B14]">
                        {client.initials}
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#14243B]">
                          {client.name}
                        </h3>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <Phone className="h-3 w-3" />
                          {client.phone}
                        </p>
                        <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                          <Mail className="h-3 w-3" />
                          {client.email}
                        </p>
                        {(client.assignedEmployeeName || client.assignedTeamName) && (
                          <p className="mt-1 truncate text-[11px] font-medium text-[#14243B]">
                            {client.assignedEmployeeName ?? "Unassigned"}
                            {client.assignedTeamName ? ` · ${client.assignedTeamName}` : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        stageMeta?.badgeClass ?? "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          stageMeta?.dotClass ?? "bg-slate-500"
                        }`}
                      />
                      {client.stage}
                      {client.stageStatus && (
                        <span className="opacity-75 font-medium">
                          · {client.stageStatus.replace(/_/g, " ")}
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/60 pt-3">
                    <div className="text-[11px] font-medium text-slate-500">
                      <span className="font-bold text-[#14243B]">
                        {client.docCategory}
                      </span>{" "}
                      | Created: {client.createdAt}
                    </div>

                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setSelectedClientId(client.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#CA8E1F]"
                      >
                        <Eye className="h-3 w-3 text-[#B47B14]" />
                        View
                      </button>
                      <button type="button" onClick={() => setEditingClient(client)} className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#CA8E1F]" title="Edit"><Pencil className="h-3 w-3" /></button>
                      <div className="relative"><button type="button" onClick={() => setOpenMenuId(openMenuId === client.id ? null : client.id)} className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-[#CA8E1F]" title="More"><MoreVertical className="h-3 w-3" /></button>{openMenuId === client.id && (<div className="absolute right-0 bottom-8 z-30 w-44 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg text-xs"><button type="button" onClick={() => { const flow: BuildStage[] = ["Billing","Quotation","Draft Preparation","Approval","In Review","Completed"]; const idx = flow.indexOf(client.stage); const next = idx === -1 ? "Draft Preparation" : flow[Math.min(flow.length - 1, idx + 1)]; setClients((prev) => prev.map((cl) => (cl.id === client.id ? { ...cl, stage: next } : cl))); setOpenMenuId(null); }} className="block w-full rounded-lg px-2.5 py-1.5 text-left font-semibold text-[#14243B] hover:bg-[#FAF7F0]">Move to Next Stage</button><button type="button" onClick={() => { setHoldTarget({ client, holdType: "Hold" }); setOpenMenuId(null); }} className="block w-full rounded-lg px-2.5 py-1.5 text-left font-semibold text-orange-700 hover:bg-orange-50">Hold</button><button type="button" onClick={() => { setHoldTarget({ client, holdType: "Hold by Client" }); setOpenMenuId(null); }} className="block w-full rounded-lg px-2.5 py-1.5 text-left font-semibold text-rose-700 hover:bg-rose-50">Hold by Client</button></div>)}</div>
                    </div>
                  </div>
                </div>
              );
            })}
            {filteredClients.length === 0 && (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl py-12 text-center text-sm text-slate-500">
                No clients match the selected document category or stage.
              </div>
            )}
          </div>
          </div>
        </div>
      </div>

      {/* Client Details Dialog */}
      <DocumentClientDetailDialog
        client={selectedClient}
        onClose={() => setSelectedClientId(null)}
        onAdvanceStage={(id, nextStage) => setClients((prev) => prev.map((cl) => (cl.id === id ? { ...cl, stage: nextStage as BuildStage } : cl)))}
      />
      <EditClientDialog client={editingClient} categories={DOCUMENT_CATEGORIES} onClose={() => setEditingClient(null)} onSave={(updated) => setClients((prev) => prev.map((cl) => (cl.id === updated.id ? { ...cl, ...updated, stage: updated.stage as BuildStage } : cl)))} />
      <HoldReasonDialog target={holdTarget} onClose={() => setHoldTarget(null)} onConfirm={(id, holdType, reason, heldFromStage) => setClients((prev) => prev.map((cl) => (cl.id === id ? { ...cl, stage: holdType, holdReason: reason, heldFromStage } : cl)))} />
    </div>
  );
}









