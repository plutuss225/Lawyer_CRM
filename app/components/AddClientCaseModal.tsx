"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient, getWorkflows } from "../lib/api";
import {
  Advocate,
  CaseRecord,
  CaseStatus,
  CaseType,
  LegalAct,
  LegalDocument,
} from "../types/crm";
import { CloseIcon, PlusIcon } from "./Icons";

interface AddClientCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  advocates: Advocate[];
  acts: LegalAct[];
  onSave: (newCase: CaseRecord) => void;
}

const CASE_TYPES: CaseType[] = [
  "Civil",
  "Criminal",
  "Family",
  "Corporate",
  "Property",
  "Writ / Constitutional",
  "Labour",
];

const CASE_STATUSES: CaseStatus[] = [
  "Active",
  "Pending Filing",
  "Hearing Scheduled",
  "Judgment Reserved",
  "Closed",
];

export default function AddClientCaseModal({
  isOpen,
  onClose,
  advocates,
  acts,
  onSave,
}: AddClientCaseModalProps) {
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [purpose, setPurpose] = useState<"case" | "document">("case");
  const [clientType, setClientType] = useState<"individual" | "corporate">("individual");
  const [clientAddress, setClientAddress] = useState("");
  const [workflowTemplateId, setWorkflowTemplateId] = useState("");
  const [buildDocCategory, setBuildDocCategory] = useState("Real Estate Documents");
  const [documentToBuild, setDocumentToBuild] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: workflowsData } = useQuery({
    queryKey: ["workflows"],
    queryFn: getWorkflows,
    retry: false,
  });

  const availableWorkflows: Array<{
    id: string;
    documentType: string;
    category: string;
  }> = React.useMemo(() => {
    const raw = Array.isArray(workflowsData)
      ? workflowsData
      : workflowsData?.data ?? workflowsData?.workflows ?? [];
    return raw.map((w: any) => ({
      id: String(w.id),
      documentType: w.documentType ?? w.document_type ?? w.name ?? "Workflow",
      category: w.category ?? "Real Estate Documents",
    }));
  }, [workflowsData]);

  const categoryWorkflows = React.useMemo(
    () => availableWorkflows.filter((w) => w.category === buildDocCategory),
    [availableWorkflows, buildDocCategory]
  );

  React.useEffect(() => {
    if (purpose === "document" && categoryWorkflows.length > 0) {
      const first = categoryWorkflows[0];
      if (!categoryWorkflows.some((w) => w.documentType === documentToBuild)) {
        setDocumentToBuild(first.documentType);
        setWorkflowTemplateId(first.id);
        setCaseTitle(`${buildDocCategory} — ${first.documentType}`);
      }
    }
  }, [purpose, categoryWorkflows, buildDocCategory, documentToBuild]);

  const createClientMutation = useMutation({
    mutationFn: createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      if (purpose === "document") {
        const categoryRouteMap: Record<string, string> = {
          "Real Estate Documents": "/real-estate-documents",
          "Legal Agreement & Contracts": "/legal-agreements",
          "Personal & Family Documents": "/personal-family-documents",
          "Society & Community Documents": "/society-documents",
          "Notice & Public Documents": "/notice-public-documents",
          "Court & Legal Proceeding": "/court-legal-proceeding",
          "Financial & Security Documents": "/financial-security-documents",
          Other: "/other-documents",
        };
        const targetRoute =
          categoryRouteMap[buildDocCategory] || "/real-estate-documents";
        onClose();
        router.push(targetRoute);
      }
    },
  });
  const [caseTitle, setCaseTitle] = useState("");
  const [caseNumber, setCaseNumber] = useState("");
  const [court, setCourt] = useState("District Court");
  const [caseType, setCaseType] = useState<CaseType>("Civil");
  const [currentStatus, setCurrentStatus] =
    useState<CaseStatus>("Hearing Scheduled");
  const [assignedAdvocateId, setAssignedAdvocateId] = useState(
    advocates[0]?.id || "adv-1"
  );
  const [selectedActs, setSelectedActs] = useState<string[]>([]);
  const [customAct, setCustomAct] = useState("");

  // Hearing fields
  const [hearingDate, setHearingDate] = useState("2026-12-17");
  const [hearingTime, setHearingTime] = useState("10:30 AM");
  const [whatHappened, setWhatHappened] = useState("");
  const [nextHearingDate, setNextHearingDate] = useState("2026-12-24");
  const [requiredDocsText, setRequiredDocsText] = useState(
    "Vakalatnama, Identity Proof"
  );

  // Fees
  const [feeAmount, setFeeAmount] = useState("50000");

  // Documents
  const [docCategory, setDocCategory] =
    useState<LegalDocument["category"]>("Vakalatnama");
  const [attachedFiles, setAttachedFiles] = useState<
    { name: string; fileName: string; fileSize: string; category: LegalDocument["category"] }[]
  >([]);

  if (!isOpen) return null;

  const toggleAct = (actLabel: string) => {
    setSelectedActs((prev) =>
      prev.includes(actLabel)
        ? prev.filter((a) => a !== actLabel)
        : [...prev, actLabel]
    );
  };

  const handleAddCustomAct = () => {
    const trimmed = customAct.trim();
    if (trimmed && !selectedActs.includes(trimmed)) {
      setSelectedActs((prev) => [...prev, trimmed]);
      setCustomAct("");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newEntries = Array.from(files).map((f) => ({
      name: f.name.replace(/\.[^/.]+$/, ""),
      fileName: f.name,
      fileSize:
        f.size > 1024 * 1024
          ? `${(f.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.max(1, Math.round(f.size / 1024))} KB`,
      category: docCategory,
    }));
    setAttachedFiles((prev) => [...prev, ...newEntries]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !caseTitle.trim()) return;

    createClientMutation.mutate({
      client_type: clientType,
      client_name: clientName.trim(),
      mobile_number: clientPhone.trim() || "+91-9876543210",
      email: clientEmail.trim() || "user@example.com",
      address: clientAddress.trim() || "Pune, Maharashtra",
      requirement_type: purpose === "document" ? "document" : "case",
      document_type: purpose === "document" ? documentToBuild : undefined,
      case_type: purpose === "case" ? caseType : undefined,
      workflow_template_id: purpose === "document" ? workflowTemplateId : undefined,
    });

    const caseId = `case-${Date.now()}`;
    const today = new Date().toISOString().split("T")[0];

    const docs: LegalDocument[] = attachedFiles.map((f, idx) => ({
      id: `doc-${Date.now()}-${idx}`,
      name: f.name,
      category: f.category,
      fileName: f.fileName,
      fileSize: f.fileSize,
      uploadedAt: today,
      caseId,
      caseTitle: caseTitle.trim(),
      clientName: clientName.trim(),
      status: "Verified",
    }));

    const requiredDocs = requiredDocsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const newCase: CaseRecord = {
      id: caseId,
      caseNumber:
        caseNumber.trim() ||
        `${caseType.slice(0, 3).toUpperCase()}/2026/${Math.floor(
          1000 + Math.random() * 9000
        )}`,
      title: caseTitle.trim(),
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim() || "+91 98000 00000",
      clientEmail: clientEmail.trim() || "client@example.com",
      caseType,
      currentStatus,
      assignedAdvocateId,
      acts: selectedActs.length > 0 ? selectedActs : ["CPC 1908"],
      court,
      filingDate: today,
      nextHearingDate: nextHearingDate || hearingDate,
      feeAmount: Number(feeAmount) || 50000,
      paidAmount: 0,
      hearings: [
        {
          id: `h-${Date.now()}`,
          date: hearingDate,
          time: hearingTime,
          court,
          whatHappened:
            whatHappened.trim() || "Initial client intake & case filing.",
          nextHearingDate,
          requiredDocuments: requiredDocs,
          status: whatHappened.trim() ? "Completed" : "Upcoming",
        },
      ],
      documents: docs,
    };

    onSave(newCase);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl border border-slate-200">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-[#14243B] px-6 py-4 text-white">
          <div>
            <h2 className="text-lg font-semibold">
              Add New Client &amp; Case (Advocate Intake Form)
            </h2>
            <p className="text-xs text-slate-300">
              Register client, assign advocate, attach documents, acts &amp; hearing schedule
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <CloseIcon className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {/* Purpose Toggle: Case vs Build a Document */}
          <div className="rounded-xl border border-[#E8DFCE] bg-[#FAF7F0] p-3">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Client Purpose
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPurpose("case")}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  purpose === "case"
                    ? "bg-[#CA8E1F] text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                For a Case
              </button>
              <button
                type="button"
                onClick={() => {
                  setPurpose("document");
                  if (!caseTitle) {
                    setCaseTitle(`Document Build: ${documentToBuild}`);
                  }
                }}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  purpose === "document"
                    ? "bg-[#CA8E1F] text-white shadow-xs"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                Build a Document
              </button>
            </div>
            {purpose === "document" && (
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Document Category
                  </label>
                  <select
                    value={buildDocCategory}
                    onChange={(e) => {
                      const cat = e.target.value;
                      setBuildDocCategory(cat);
                      const firstDoc =
                        categoryWorkflows[0]?.documentType || "Sale Deed";
                      setDocumentToBuild(firstDoc);
                      setCaseTitle(`${cat} — ${firstDoc}`);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#14243B] outline-none focus:border-[#CA8E1F]"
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
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-600">
                    Document to Build (Workflow)
                  </label>
                  <select
                    value={documentToBuild}
                    onChange={(e) => {
                      const selectedName = e.target.value;
                      setDocumentToBuild(selectedName);
                      setCaseTitle(`${buildDocCategory} — ${selectedName}`);
                      const match = categoryWorkflows.find(
                        (w) => w.documentType === selectedName
                      );
                      if (match) setWorkflowTemplateId(match.id);
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-[#14243B] outline-none focus:border-[#CA8E1F]"
                  >
                    {categoryWorkflows.length === 0 ? (
                      <option value="">No workflows in this category</option>
                    ) : (
                      categoryWorkflows.map((wf) => (
                        <option key={wf.id} value={wf.documentType}>
                          {wf.documentType}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>
            )}
          </div>
          {/* Client & Case Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="e.g. Rajeshwar Singh"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                {purpose === "document" ? "Document Title *" : "Case Title *"}
              </label>
              <input
                type="text"
                required
                value={caseTitle}
                onChange={(e) => setCaseTitle(e.target.value)}
                placeholder="e.g. Singh vs State / ABC vs XYZ"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Client Phone
              </label>
              <input
                type="text"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="+91 98110 XXXXX"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Client Email
              </label>
              <input
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="client@email.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
              />
            </div>
            </div>
            {purpose === "case" ? (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                      Case Type
              </label>
              <select
                value={caseType}
                onChange={(e) => setCaseType(e.target.value as CaseType)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#14243B] focus:outline-none"
              >
                {CASE_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Current Status
              </label>
              <select
                value={currentStatus}
                onChange={(e) => setCurrentStatus(e.target.value as CaseStatus)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#14243B] focus:outline-none"
              >
                {CASE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Assign to Advocate
              </label>
              <select
                value={assignedAdvocateId}
                onChange={(e) => setAssignedAdvocateId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:border-[#14243B] focus:outline-none"
              >
                {advocates.map((adv) => (
                  <option key={adv.id} value={adv.id}>
                    {adv.name} ({adv.role})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                Court &amp; Case Number
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={court}
                  onChange={(e) => setCourt(e.target.value)}
                  placeholder="District Court"
                  className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
                />
                <input
                  type="text"
                  value={caseNumber}
                  onChange={(e) => setCaseNumber(e.target.value)}
                  placeholder="Case No. (Auto)"
                  className="w-1/2 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Applicable Acts */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="block text-xs font-semibold uppercase tracking-wide text-slate-700 mb-2">
              Applicable Acts &amp; Sections
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {acts.map((act) => {
                const active = selectedActs.includes(act.shortName);
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => toggleAct(act.shortName)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? "bg-[#14243B] text-white"
                        : "bg-white text-slate-700 border border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {act.shortName}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={customAct}
                onChange={(e) => setCustomAct(e.target.value)}
                placeholder="Add specific Act / Section (e.g. IPC Sec 420)"
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-[#14243B] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddCustomAct}
                className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-300"
              >
                + Add Act
              </button>
            </div>
          </div>
              </>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-xl border border-[#E8DFCE] bg-[#FAF7F0]/60 p-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                    Client Type
                  </label>
                  <select
                    value={clientType}
                    onChange={(e) =>
                      setClientType(e.target.value as "individual" | "corporate")
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#CA8E1F] focus:outline-none"
                  >
                    <option value="individual">Individual</option>
                    <option value="corporate">Corporate</option>
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="e.g. Baner, Pune, Maharashtra"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#CA8E1F] focus:outline-none"
                  />
                </div>
              </div>
            )}

          {/* Hearing & Proceedings (Case only) */}
          {purpose === "case" && (<>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
              Hearing Date, Proceedings &amp; Next Hearing
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Hearing Date
                </label>
                <input
                  type="date"
                  value={hearingDate}
                  onChange={(e) => setHearingDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Hearing Time
                </label>
                <input
                  type="text"
                  value={hearingTime}
                  onChange={(e) => setHearingTime(e.target.value)}
                  placeholder="10:30 AM"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Next Hearing Date
                </label>
                <input
                  type="date"
                  value={nextHearingDate}
                  onChange={(e) => setNextHearingDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-600 mb-1">
                What Happened on Hearing (Proceedings / Order Summary)
              </label>
              <textarea
                rows={2}
                value={whatHappened}
                onChange={(e) => setWhatHappened(e.target.value)}
                placeholder="e.g. Notice issued to opposite party; court directed filing of reply..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#14243B] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Required Documents for Next Hearing (comma-separated)
                </label>
                <input
                  type="text"
                  value={requiredDocsText}
                  onChange={(e) => setRequiredDocsText(e.target.value)}
                  placeholder="Vakalatnama, Affidavit, Original Deed"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-600 mb-1">
                  Agreed Legal Fee (₹)
                </label>
                <input
                  type="number"
                  value={feeAmount}
                  onChange={(e) => setFeeAmount(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Document Upload */}
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <label className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Upload Client / Case Documents
              </label>
              <select
                value={docCategory}
                onChange={(e) =>
                  setDocCategory(e.target.value as LegalDocument["category"])
                }
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
              >
                <option value="Vakalatnama">Vakalatnama</option>
                <option value="Plaint / Petition">Plaint / Petition</option>
                <option value="Affidavit">Affidavit</option>
                <option value="Evidence / Exhibit">Evidence / Exhibit</option>
                <option value="FIR / Charge Sheet">FIR / Charge Sheet</option>
                <option value="Court Order">Court Order</option>
                <option value="Contract / Agreement">Contract / Agreement</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#14243B] file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-[#1e3556]"
            />
            {attachedFiles.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {attachedFiles.map((f, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-md bg-white px-2.5 py-1 text-xs border border-slate-200 text-slate-700"
                  >
                    📄 {f.fileName} ({f.category})
                  </span>
                ))}
              </div>
            )}
          </div>
          </>)}

          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#14243B] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1e3556]"
            >
              <PlusIcon className="w-4 h-4" />
              Save Client &amp; Case
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
