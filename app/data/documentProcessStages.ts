import React from "react";
import {
  CheckCircle2,
  CreditCard,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  Gavel,
  Globe,
  PauseCircle,
  PenLine,
  Scale,
  Send,
  ShieldCheck,
  Stamp,
} from "lucide-react";

export interface ProcessStageDef {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeClass: string;
  dotClass: string;
}

const HOLD_STAGES: ProcessStageDef[] = [
  {
    label: "Hold",
    icon: PauseCircle,
    badgeClass: "bg-orange-50 text-orange-700",
    dotClass: "bg-orange-500",
  },
  {
    label: "Hold by Client",
    icon: PauseCircle,
    badgeClass: "bg-rose-50 text-rose-700",
    dotClass: "bg-rose-500",
  },
];

export const DEFAULT_STAGE_TABS: ProcessStageDef[] = [
  {
    label: "Billing",
    icon: CreditCard,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Quotation",
    icon: FileText,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Draft Preparation",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Approval",
    icon: CheckCircle2,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "In Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const CONVEYANCING_REGISTRATION_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Documents Received",
    icon: FileCheck2,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Title Verification",
    icon: Scale,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Quotation & Stamp Duty",
    icon: CreditCard,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Under Advocate Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Sent to Client",
    icon: Send,
    badgeClass: "bg-sky-50 text-sky-700",
    dotClass: "bg-sky-500",
  },
  {
    label: "Registration Pending",
    icon: Stamp,
    badgeClass: "bg-orange-50 text-orange-700",
    dotClass: "bg-orange-500",
  },
  {
    label: "Registered",
    icon: ShieldCheck,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const ONLINE_LEAVE_LICENCE_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Documents Received",
    icon: FileCheck2,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Portal Entry Pending",
    icon: Globe,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Stamp Duty & Fees",
    icon: CreditCard,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  {
    label: "Execution Pending",
    icon: Stamp,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Registration Pending",
    icon: ShieldCheck,
    badgeClass: "bg-orange-50 text-orange-700",
    dotClass: "bg-orange-500",
  },
  {
    label: "Registered",
    icon: CheckCircle2,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const FAST_TRACK_NOTARIZATION_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Under Advocate Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Stamping & Notarization",
    icon: Stamp,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const ADVISORY_REVIEW_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Documents Received",
    icon: FileCheck2,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Under Legal Verification",
    icon: Scale,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Report Drafting",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Under Senior Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const COURT_FILING_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Under Legal Verification",
    icon: Scale,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Under Advocate Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Filing Pending",
    icon: Send,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Hearing Scheduled",
    icon: Gavel,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-600",
  },
  {
    label: "Order Received",
    icon: ShieldCheck,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const SOCIETY_MATTERS_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Under Legal Verification",
    icon: Scale,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Submitted to Society",
    icon: Send,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Approved / Issued",
    icon: ShieldCheck,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

const CONTRACT_AGREEMENT_STAGES: ProcessStageDef[] = [
  {
    label: "Documents Pending",
    icon: FolderOpen,
    badgeClass: "bg-amber-50 text-amber-800",
    dotClass: "bg-amber-500",
  },
  {
    label: "Under Legal Verification",
    icon: Scale,
    badgeClass: "bg-indigo-50 text-indigo-700",
    dotClass: "bg-indigo-500",
  },
  {
    label: "Terms Confirmation",
    icon: FileText,
    badgeClass: "bg-blue-50 text-blue-700",
    dotClass: "bg-blue-500",
  },
  {
    label: "Drafting in Progress",
    icon: PenLine,
    badgeClass: "bg-purple-50 text-purple-700",
    dotClass: "bg-purple-500",
  },
  {
    label: "Under Advocate Review",
    icon: Eye,
    badgeClass: "bg-cyan-50 text-cyan-700",
    dotClass: "bg-cyan-500",
  },
  {
    label: "Sent to Client",
    icon: Send,
    badgeClass: "bg-sky-50 text-sky-700",
    dotClass: "bg-sky-500",
  },
  {
    label: "Execution Pending",
    icon: Stamp,
    badgeClass: "bg-emerald-50 text-emerald-700",
    dotClass: "bg-emerald-500",
  },
  {
    label: "Completed",
    icon: CheckCircle2,
    badgeClass: "bg-green-50 text-green-700",
    dotClass: "bg-green-600",
  },
  ...HOLD_STAGES,
];

export function getStagesForCategory(category: string): ProcessStageDef[] {
  if (!category || category === "All") {
    return DEFAULT_STAGE_TABS;
  }

  const upper = category.toUpperCase();

  if (upper.includes("ONLINE LEAVE AND LICEN")) {
    return ONLINE_LEAVE_LICENCE_STAGES;
  }

  if (upper.includes("DOCUMENT REVIEW") || upper.includes("TITLE SEARCH")) {
    return ADVISORY_REVIEW_STAGES;
  }

  if (
    upper.includes("RERA") ||
    upper.includes("APPEAL") ||
    upper.includes("APPLICATION") ||
    upper.includes("DIVORCE") ||
    upper.includes("PROBATE") ||
    upper.includes("HEIRSHIP") ||
    upper === "PAAA"
  ) {
    return COURT_FILING_STAGES;
  }

  if (
    upper.includes("AFFIDAVIT") ||
    upper.includes("POWER OF ATTORNEY") ||
    upper.includes("INDEMNITY") ||
    upper === "DECLARATION" ||
    upper === "WILL"
  ) {
    return FAST_TRACK_NOTARIZATION_STAGES;
  }

  if (upper.includes("SOCIETY")) {
    return SOCIETY_MATTERS_STAGES;
  }

  if (
    upper.includes("CONTRACT") ||
    upper.includes("FRANCHISE") ||
    upper === "MOU" ||
    upper.includes("SUPPLEMENTARY") ||
    upper.includes("LEAVE AND LICEN")
  ) {
    return CONTRACT_AGREEMENT_STAGES;
  }

  return CONVEYANCING_REGISTRATION_STAGES;
}

const ALL_KNOWN_STAGES: ProcessStageDef[] = [
  ...DEFAULT_STAGE_TABS,
  ...CONVEYANCING_REGISTRATION_STAGES,
  ...ONLINE_LEAVE_LICENCE_STAGES,
  ...FAST_TRACK_NOTARIZATION_STAGES,
  ...ADVISORY_REVIEW_STAGES,
  ...COURT_FILING_STAGES,
  ...SOCIETY_MATTERS_STAGES,
  ...CONTRACT_AGREEMENT_STAGES,
];

export function getStageStyle(stage: string): {
  badgeClass: string;
  dotClass: string;
} {
  const found = ALL_KNOWN_STAGES.find((s) => s.label === stage);
  return found
    ? { badgeClass: found.badgeClass, dotClass: found.dotClass }
    : { badgeClass: "bg-slate-100 text-slate-700", dotClass: "bg-slate-500" };
}

export function getNextStageForCategory(
  category: string,
  currentStage: string
): string | null {
  const flow = getStagesForCategory(category)
    .map((s) => s.label)
    .filter((l) => l !== "Hold" && l !== "Hold by Client");

  const idx = flow.indexOf(currentStage);
  if (idx === -1) return flow[0] ?? null;
  if (idx >= flow.length - 1) return null;
  return flow[idx + 1];
}

export function getStageProgressForCategory(
  category: string,
  currentStage: string
): number {
  const flow = getStagesForCategory(category)
    .map((s) => s.label)
    .filter((l) => l !== "Hold" && l !== "Hold by Client");

  const idx = flow.indexOf(currentStage);
  if (idx === -1) return 25;
  return Math.round(((idx + 1) / flow.length) * 100);
}
