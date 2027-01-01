"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar as CalendarIcon,
  List,
  Plus,
  MapPin,
  Clock,
  CheckCircle2,
  Send,
  FileText,
  UserCheck,
  X,
  Phone,
  ExternalLink,
  Upload,
  Edit3,
  Navigation,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useFieldLocation } from "../hooks/useFieldLocation";

type VisitType = "Scheduled" | "Direct";
type ApprovalStatus = "Draft" | "Pending Approval" | "Approved";
type CalendarRange = "Day" | "Week" | "Month";

interface RequiredDocItem {
  id: string;
  label: string;
  uploadedFile?: string;
}

interface VisitRecord {
  id: string;
  clientName: string;
  phone: string;
  address: string;
  visitType: VisitType;
  caseType: string;
  caseDetails?: string;
  documentType: string;
  documentsCollected: string;
  requiredDocs: RequiredDocItem[];
  staffName: string;
  dayLabel: string; // e.g. "Mon 21"
  timeSlot: string; // e.g. "9 AM"
  approvalStatus: ApprovalStatus;
  colorClass: string;
}

const INITIAL_VISITS: VisitRecord[] = [
  {
    id: "v-1",
    clientName: "Rohan Mehta",
    phone: "+91 98230 45120",
    address: "FC Road, Shivajinagar, Pune, Maharashtra",
    visitType: "Scheduled",
    caseType: "Civil Case",
    documentType: "Affidavit",
    documentsCollected: "4 of 5 uploaded (1 pending)",
    requiredDocs: [
      { id: "d1", label: "ID Proof (Aadhaar / PAN)", uploadedFile: "aadhaar_rohan.pdf" },
      { id: "d2", label: "Address Proof", uploadedFile: "electricity_bill.pdf" },
      { id: "d3", label: "Signed Affidavit Draft", uploadedFile: "affidavit_signed.pdf" },
      { id: "d4", label: "Passport Size Photo", uploadedFile: "photo_rohan.jpg" },
      { id: "d5", label: "Supporting Witness Statement" },
    ],
    staffName: "Rohan Deshmukh",
    dayLabel: "Mon 21",
    timeSlot: "9 AM",
    approvalStatus: "Pending Approval",
    colorClass: "bg-blue-100/90 text-blue-800 border-blue-200",
  },
  {
    id: "v-2",
    clientName: "Priya Sharma",
    phone: "+91 98901 22334",
    address: "Kothrud, Pune, Maharashtra",
    visitType: "Scheduled",
    caseType: "Property Case",
    documentType: "Sale Deed & 7/12 Extract",
    documentsCollected: "Original Sale Deed, Index II",
    requiredDocs: [
      { id: "d1", label: "Original Sale Deed", uploadedFile: "sale_deed.pdf" },
      { id: "d2", label: "Index II Copy", uploadedFile: "index_2.pdf" },
      { id: "d3", label: "7/12 Extract", uploadedFile: "7_12_extract.pdf" },
      { id: "d4", label: "Client KYC", uploadedFile: "kyc_priya.pdf" },
    ],
    staffName: "Sneha Kulkarni",
    dayLabel: "Tue 22",
    timeSlot: "10 AM",
    approvalStatus: "Approved",
    colorClass: "bg-emerald-100/90 text-emerald-800 border-emerald-200",
  },
  {
    id: "v-3",
    clientName: "Scheduled Visit",
    phone: "+91 97654 11223",
    address: "Baner Road, Pune, Maharashtra",
    visitType: "Scheduled",
    caseType: "Revenue Matter",
    documentType: "Mutation Entry",
    documentsCollected: "Pending Collection",
    requiredDocs: [
      { id: "d1", label: "Mutation Application" },
      { id: "d2", label: "7/12 Extract" },
      { id: "d3", label: "Owner ID Proof" },
    ],
    staffName: "Karan Malhotra",
    dayLabel: "Thu 24",
    timeSlot: "10 AM",
    approvalStatus: "Draft",
    colorClass: "bg-sky-100/90 text-sky-800 border-sky-200",
  },
  {
    id: "v-4",
    clientName: "Amit Verma",
    phone: "+91 98111 77889",
    address: "Viman Nagar, Pune, Maharashtra",
    visitType: "Direct",
    caseType: "Family Case",
    documentType: "Marriage Certificate & KYC",
    documentsCollected: "Aadhaar, Marriage Cert",
    requiredDocs: [
      { id: "d1", label: "Marriage Certificate", uploadedFile: "marriage_cert.pdf" },
      { id: "d2", label: "Aadhaar Card", uploadedFile: "aadhaar_amit.pdf" },
      { id: "d3", label: "Address Proof" },
    ],
    staffName: "Rohan Deshmukh",
    dayLabel: "Mon 21",
    timeSlot: "2 PM",
    approvalStatus: "Pending Approval",
    colorClass: "bg-purple-100/90 text-purple-800 border-purple-200",
  },
];

const WEEK_DAYS = [
  "Mon 21",
  "Tue 22",
  "Wed 23",
  "Thu 24",
  "Fri 25",
  "Sat 26",
  "Sun 27",
];
const TIME_SLOTS = ["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"];

export default function VisitsPage() {
  const [visits, setVisits] = useState<VisitRecord[]>(INITIAL_VISITS);
  const {
    sendLiveLocation,
    isLocating,
    isSending,
    isBusy: locationBusy,
    isSuccess: locationSaved,
    lastLocation,
    lastResponse: locationResponse,
    error: locationError,
  } = useFieldLocation();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [calendarRange, setCalendarRange] = useState<CalendarRange>("Week");
  const [typeFilter, setTypeFilter] = useState<
    "All" | "Scheduled" | "Direct" | "Pending Approval"
  >("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);
  const [detailStep, setDetailStep] = useState<1 | 2>(1);
  const [isEditingVisit, setIsEditingVisit] = useState(false);
  const [editForm, setEditForm] = useState({
    clientName: "",
    phone: "",
    address: "",
    caseType: "",
    caseDetails: "",
  });

  const selectedVisit = useMemo(
    () => visits.find((v) => v.id === selectedVisitId) ?? null,
    [visits, selectedVisitId]
  );

  const openVisitDetails = (visit: VisitRecord) => {
    setSelectedVisitId(visit.id);
    setDetailStep(1);
    setIsEditingVisit(false);
    setEditForm({
      clientName: visit.clientName,
      phone: visit.phone,
      address: visit.address,
      caseType: visit.caseType,
      caseDetails: visit.caseDetails || "",
    });
  };

  const handleSaveStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVisit) return;
    setVisits((prev) =>
      prev.map((v) =>
        v.id === selectedVisit.id
          ? {
              ...v,
              clientName: editForm.clientName,
              phone: editForm.phone,
              address: editForm.address,
              caseType: editForm.caseType,
              caseDetails: editForm.caseDetails,
            }
          : v
      )
    );
    setIsEditingVisit(false);
    setDetailStep(2);
  };

  const handleUploadDoc = (docId: string, fileName: string) => {
    if (!selectedVisit) return;
    setVisits((prev) =>
      prev.map((v) => {
        if (v.id !== selectedVisit.id) return v;
        const updatedDocs = v.requiredDocs.map((d) =>
          d.id === docId ? { ...d, uploadedFile: fileName } : d
        );
        const uploadedCount = updatedDocs.filter((d) => d.uploadedFile).length;
        return {
          ...v,
          requiredDocs: updatedDocs,
          documentsCollected: `${uploadedCount} of ${updatedDocs.length} uploaded`,
        };
      })
    );
  };

  const [form, setForm] = useState({
    clientName: "",
    visitType: "Scheduled" as VisitType,
    caseType: "Civil Case",
    documentType: "Sale Deed & KYC",
    documentsCollected: "",
    staffName: "Rohan Deshmukh",
    dayLabel: "Wed 23",
    timeSlot: "11 AM",
  });

  const stats = useMemo(() => {
    return {
      total: visits.length,
      scheduled: visits.filter((v) => v.visitType === "Scheduled").length,
      direct: visits.filter((v) => v.visitType === "Direct").length,
      pending: visits.filter((v) => v.approvalStatus === "Pending Approval")
        .length,
    };
  }, [visits]);

  const filteredVisits = useMemo(() => {
    return visits.filter((v) => {
      if (typeFilter === "Scheduled") return v.visitType === "Scheduled";
      if (typeFilter === "Direct") return v.visitType === "Direct";
      if (typeFilter === "Pending Approval")
        return v.approvalStatus === "Pending Approval";
      return true;
    });
  }, [visits, typeFilter]);

  const handleSendToAdmin = (id: string) => {
    setVisits((prev) =>
      prev.map((v) =>
        v.id === id ? { ...v, approvalStatus: "Pending Approval" } : v
      )
    );
  };

  const handleCreateVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.clientName.trim()) return;
    const newVisit: VisitRecord = {
      id: `v-${Date.now()}`,
      clientName: form.clientName.trim(),
      phone: "+91 98000 00000",
      address: "Pune, Maharashtra",
      visitType: form.visitType,
      caseType: form.caseType,
      documentType: form.documentType,
      documentsCollected: form.documentsCollected || "0 of 4 uploaded",
      requiredDocs: [
        { id: "d1", label: "ID Proof (Aadhaar / PAN)" },
        { id: "d2", label: "Address Proof" },
        { id: "d3", label: `${form.documentType} Copy` },
        { id: "d4", label: "Signed Vakalatnama" },
      ],
      staffName: form.staffName,
      dayLabel: form.dayLabel,
      timeSlot: form.timeSlot,
      approvalStatus: "Pending Approval",
      colorClass:
        form.visitType === "Scheduled"
          ? "bg-blue-100/90 text-blue-800 border-blue-200"
          : "bg-amber-100/90 text-amber-800 border-amber-200",
    };
    setVisits((prev) => [newVisit, ...prev]);
    setIsModalOpen(false);
    setForm({
      clientName: "",
      visitType: "Scheduled",
      caseType: "Civil Case",
      documentType: "Sale Deed & KYC",
      documentsCollected: "",
      staffName: "Rohan Deshmukh",
      dayLabel: "Wed 23",
      timeSlot: "11 AM",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#14243B]">
            Client Visits &amp; Document Collection
          </h2>
          <p className="text-sm text-slate-500">
            Schedule or log direct staff visits, collect case documents, and
            submit to Admin for approval
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={locationBusy}
            onClick={() => sendLiveLocation("Client visit field location")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D99B26]/60 bg-white/80 px-4 py-2.5 text-sm font-semibold text-[#14243B] shadow-xs transition hover:border-[#CA8E1F] hover:bg-[#FAF7F0] disabled:opacity-60"
          >
            {locationBusy ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
            ) : (
              <Navigation className="h-4 w-4 text-[#B47B14]" />
            )}
            <span>
              {isLocating
                ? "Getting GPS..."
                : isSending
                ? "Logging Location..."
                : "Log Live Location"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
          >
            <Plus className="h-4 w-4" />
            Log / Schedule Visit
          </button>
        </div>
      </div>

      {locationError && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 shadow-xs">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{locationError}</span>
        </div>
      )}

      {locationSaved && lastLocation && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-xs">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            {locationResponse?.message || "Field location logged successfully."}
          </span>
          <span className="font-mono text-xs text-emerald-700">
            {lastLocation.latitude}, {lastLocation.longitude} ({lastLocation.timestamp})
          </span>
        </div>
      )}

      {/* 4 KPI Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => setTypeFilter("All")}
          className={`flex items-center gap-3.5 rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-md ${
            typeFilter === "All"
              ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14] border border-[#D99B26]/30">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">{stats.total}</div>
            <div className="text-xs font-medium text-slate-500">Total Visits</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTypeFilter("Scheduled")}
          className={`flex items-center gap-3.5 rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-md ${
            typeFilter === "Scheduled"
              ? "border-blue-400 ring-1 ring-blue-200"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <CalendarIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.scheduled}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Scheduled Visits
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTypeFilter("Direct")}
          className={`flex items-center gap-3.5 rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-md ${
            typeFilter === "Direct"
              ? "border-purple-400 ring-1 ring-purple-200"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.direct}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Direct Visits
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setTypeFilter("Pending Approval")}
          className={`flex items-center gap-3.5 rounded-2xl border bg-white/65 backdrop-blur-2xl p-4 text-left shadow-xs transition hover:shadow-md ${
            typeFilter === "Pending Approval"
              ? "border-amber-400 ring-1 ring-amber-200"
              : "border-slate-200/80"
          }`}
        >
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <div className="text-2xl font-bold text-[#14243B]">
              {stats.pending}
            </div>
            <div className="text-xs font-medium text-slate-500">
              Pending Admin Approval
            </div>
          </div>
        </button>
      </div>

      {/* Controls Bar: Day/Week/Month + Filter + Calendar/List Toggler */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-2xl p-3 shadow-xs">
        <div className="flex items-center gap-1.5">
          {(["Day", "Week", "Month"] as const).map((range) => (
            <button
              key={range}
              type="button"
              onClick={() => setCalendarRange(range)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                calendarRange === range
                  ? "border border-[#CA8E1F] bg-[#FAF7F0] text-[#14243B] shadow-2xs"
                  : "text-slate-600 hover:bg-white/80"
              }`}
            >
              {range}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(["All", "Scheduled", "Direct", "Pending Approval"] as const).map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setTypeFilter(tab)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    typeFilter === tab
                      ? "bg-[#CA8E1F] text-white"
                      : "border border-slate-200 bg-white/80 text-slate-600 hover:bg-white"
                  }`}
                >
                  {tab}
                </button>
              )
            )}
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("calendar")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === "calendar"
                  ? "bg-[#CA8E1F] text-white"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              <CalendarIcon className="h-3.5 w-3.5" />
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-[#CA8E1F] text-white"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>
        </div>
      </div>

      {/* Calendar View vs List View */}
      {viewMode === "calendar" ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-2xl p-4 shadow-xs">
          <div className="min-w-[720px]">
            {/* Day Headers */}
            <div className="grid grid-cols-8 border-b border-slate-200/80 pb-2.5 text-center text-xs font-semibold text-slate-600">
              <div />
              {WEEK_DAYS.map((day) => {
                const isToday = day === "Thu 24";
                return (
                  <div key={day} className="px-1">
                    <div
                      className={`mx-auto inline-flex flex-col items-center rounded-xl px-3 py-1 ${
                        isToday
                          ? "bg-blue-50 text-blue-700 font-bold"
                          : "text-slate-700"
                      }`}
                    >
                      <span>{day.split(" ")[0]}</span>
                      <span className="text-sm font-bold">
                        {day.split(" ")[1]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Time Slots Grid */}
            <div className="divide-y divide-slate-100">
              {TIME_SLOTS.map((slot) => (
                <div key={slot} className="grid grid-cols-8 min-h-[68px]">
                  <div className="flex items-start justify-end pr-3 pt-2 text-xs font-medium text-slate-400">
                    {slot}
                  </div>
                  {WEEK_DAYS.map((day) => {
                    const slotVisits = filteredVisits.filter(
                      (v) => v.dayLabel === day && v.timeSlot === slot
                    );
                    const isTodayCol = day === "Thu 24";
                    return (
                      <div
                        key={`${day}-${slot}`}
                        className={`border-l border-slate-100 p-1.5 ${
                          isTodayCol ? "bg-blue-50/30" : ""
                        }`}
                      >
                        {slotVisits.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => openVisitDetails(v)}
                            className={`mb-1 w-full text-left rounded-xl border p-2 text-[11px] shadow-2xs transition hover:ring-1 hover:ring-[#CA8E1F] ${v.colorClass}`}
                          >
                            <div className="font-bold truncate">
                              {v.clientName}
                            </div>
                            <div className="truncate opacity-85">
                              {v.caseType}
                            </div>
                            <div className="mt-0.5 truncate text-[10px] font-medium opacity-75">
                              By: {v.staffName}
                            </div>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-2xl shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/60 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-4 py-3.5">Visiting Employee</th>
                <th className="px-4 py-3.5">Visit Type</th>
                <th className="px-4 py-3.5">Case &amp; Document Type</th>
                <th className="px-4 py-3.5">Collected Docs</th>
                <th className="px-4 py-3.5">Schedule</th>
                <th className="px-4 py-3.5">Admin Approval</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredVisits.map((v) => (
                <tr key={v.id} className="hover:bg-white/60">
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-[#14243B]">
                      {v.clientName}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#14243B]">
                    {v.staffName}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        v.visitType === "Scheduled"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-purple-50 text-purple-700"
                      }`}
                    >
                      {v.visitType}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[#14243B]">
                      {v.caseType}
                    </div>
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <FileText className="h-3 w-3" />
                      {v.documentType}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-xs text-slate-600">
                    {v.documentsCollected}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                    {v.dayLabel}, {v.timeSlot}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        v.approvalStatus === "Approved"
                          ? "bg-emerald-50 text-emerald-700"
                          : v.approvalStatus === "Pending Approval"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {v.approvalStatus === "Approved" && (
                        <CheckCircle2 className="h-3 w-3" />
                      )}
                      {v.approvalStatus}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => openVisitDetails(v)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#CA8E1F] hover:text-[#14243B]"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Log / Schedule Visit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4 backdrop-blur-[2px]"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Log / Schedule Client Visit
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateVisit} className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Client Name
                  </label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) =>
                      setForm({ ...form, clientName: e.target.value })
                    }
                    placeholder="e.g. Suresh Kulkarni"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Visit Type
                  </label>
                  <select
                    value={form.visitType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        visitType: e.target.value as VisitType,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="Scheduled">Scheduled Visit</option>
                    <option value="Direct">Direct Visit</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Case Type
                  </label>
                  <select
                    value={form.caseType}
                    onChange={(e) =>
                      setForm({ ...form, caseType: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  >
                    <option>Civil Case</option>
                    <option>Property Case</option>
                    <option>Family Case</option>
                    <option>Revenue Matter</option>
                    <option>Corporate</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Document Type
                  </label>
                  <input
                    type="text"
                    value={form.documentType}
                    onChange={(e) =>
                      setForm({ ...form, documentType: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-600">
                  Documents Collected
                </label>
                <input
                  type="text"
                  value={form.documentsCollected}
                  onChange={(e) =>
                    setForm({ ...form, documentsCollected: e.target.value })
                  }
                  placeholder="e.g. Original Sale Deed, Aadhaar, Signed Vakalatnama"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Day
                  </label>
                  <select
                    value={form.dayLabel}
                    onChange={(e) =>
                      setForm({ ...form, dayLabel: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  >
                    {WEEK_DAYS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Time Slot
                  </label>
                  <select
                    value={form.timeSlot}
                    onChange={(e) =>
                      setForm({ ...form, timeSlot: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  >
                    {TIME_SLOTS.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600">
                    Staff Member
                  </label>
                  <input
                    type="text"
                    value={form.staffName}
                    onChange={(e) =>
                      setForm({ ...form, staffName: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-4 py-2 font-semibold text-white hover:bg-[#B47B14]"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send to Admin for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Visit Details & 2-Step Collection Dialog */}
      {selectedVisit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-transparent p-4 backdrop-blur-[2px]"
          onClick={() => setSelectedVisitId(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-[#FAF7F0] px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-[#14243B]">
                  {selectedVisit.clientName}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedVisit.visitType} Visit • {selectedVisit.dayLabel},{" "}
                  {selectedVisit.timeSlot}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedVisitId(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 2-Step Indicator */}
            <div className="grid grid-cols-2 border-b border-slate-100 bg-slate-50/70 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setDetailStep(1)}
                className={`py-3 text-center border-b-2 transition ${
                  detailStep === 1
                    ? "border-[#CA8E1F] text-[#14243B] bg-white"
                    : "border-transparent text-slate-500"
                }`}
              >
                Step 1: Visit &amp; Client Details
              </button>
              <button
                type="button"
                onClick={() => setDetailStep(2)}
                className={`py-3 text-center border-b-2 transition ${
                  detailStep === 2
                    ? "border-[#CA8E1F] text-[#14243B] bg-white"
                    : "border-transparent text-slate-500"
                }`}
              >
                Step 2: Upload Documents (
                {selectedVisit.requiredDocs.filter((d) => d.uploadedFile).length}
                /{selectedVisit.requiredDocs.length})
              </button>
            </div>

            <div className="p-6">
              {detailStep === 1 ? (
                <div className="space-y-4">
                  {!isEditingVisit ? (
                    <>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <span className="text-slate-400 block">Client Name</span>
                          <span className="mt-0.5 font-bold text-[#14243B] text-sm">
                            {selectedVisit.clientName}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <span className="text-slate-400 block">Phone Number</span>
                          <span className="mt-0.5 inline-flex items-center gap-1.5 font-bold text-[#14243B] text-sm">
                            <Phone className="h-3.5 w-3.5 text-[#B47B14]" />
                            {selectedVisit.phone}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <span className="text-slate-400 block">Case Type</span>
                          <span className="mt-0.5 font-bold text-[#14243B] text-sm">
                            {selectedVisit.caseType}
                          </span>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                          <span className="text-slate-400 block">Document Type</span>
                          <span className="mt-0.5 font-bold text-[#14243B] text-sm">
                            {selectedVisit.documentType}
                          </span>
                        </div>
                        {selectedVisit.caseDetails && (
                          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                            <span className="text-slate-400 block">
                              Case Details
                            </span>
                            <p className="mt-0.5 font-medium text-[#14243B]">
                              {selectedVisit.caseDetails}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Location + Google Maps Redirect */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8DFCE] bg-[#FAF7F0] p-4">
                        <div className="flex items-start gap-2.5">
                          <MapPin className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#B47B14]" />
                          <div>
                            <p className="text-xs font-semibold text-slate-500">
                              Visit Location
                            </p>
                            <p className="text-sm font-bold text-[#14243B]">
                              {selectedVisit.address}
                            </p>
                          </div>
                        </div>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            selectedVisit.address
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-xs font-semibold text-[#14243B] shadow-2xs hover:border-[#CA8E1F]"
                        >
                          Open Google Maps
                          <ExternalLink className="h-3.5 w-3.5 text-[#B47B14]" />
                        </a>
                      </div>

                      <div className="flex flex-wrap justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingVisit(true)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Visit &amp; Edit Details
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailStep(2)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                        >
                          Next: Upload Documents →
                        </button>
                      </div>
                    </>
                  ) : (
                    <form onSubmit={handleSaveStep1} className="space-y-3 text-xs">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">
                            Client Name
                          </label>
                          <input
                            type="text"
                            required
                            value={editForm.clientName}
                            onChange={(e) =>
                              setEditForm({ ...editForm, clientName: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block font-semibold text-slate-600">
                            Phone Number
                          </label>
                          <input
                            type="text"
                            required
                            value={editForm.phone}
                            onChange={(e) =>
                              setEditForm({ ...editForm, phone: e.target.value })
                            }
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">
                          Address / Location
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.address}
                          onChange={(e) =>
                            setEditForm({ ...editForm, address: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">
                          Case Type
                        </label>
                        <select
                          value={editForm.caseType}
                          onChange={(e) =>
                            setEditForm({ ...editForm, caseType: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                        >
                          <option>Civil Case</option>
                          <option>Property Case</option>
                          <option>Family Case</option>
                          <option>Revenue Matter</option>
                          <option>Corporate</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block font-semibold text-slate-600">
                          Case Details
                        </label>
                        <textarea
                          rows={3}
                          value={editForm.caseDetails}
                          onChange={(e) =>
                            setEditForm({
                              ...editForm,
                              caseDetails: e.target.value,
                            })
                          }
                          placeholder="Enter case details, survey/case number, or visit notes..."
                          className="w-full rounded-xl border border-slate-200 px-3 py-2 outline-none focus:border-[#CA8E1F]"
                        />
                      </div>
                      <div className="flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setIsEditingVisit(false)}
                          className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-xl bg-[#CA8E1F] px-4 py-2 font-semibold text-white hover:bg-[#B47B14]"
                        >
                          Save &amp; Continue to Step 2 →
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {(() => {
                    const total = selectedVisit.requiredDocs.length;
                    const uploaded = selectedVisit.requiredDocs.filter(
                      (d) => d.uploadedFile
                    ).length;
                    const pending = total - uploaded;
                    return (
                      <div className="rounded-xl border border-[#E8DFCE] bg-[#FAF7F0] p-3.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-[#14243B]">
                            {selectedVisit.documentType} Checklist
                          </span>
                          <span>
                            <span className="text-emerald-700">
                              {uploaded} Uploaded
                            </span>{" "}
                            •{" "}
                            <span className="text-amber-700">
                              {pending} Pending
                            </span>
                          </span>
                        </div>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#B47B14] to-[#D99B26] transition-all"
                            style={{
                              width: `${total ? (uploaded / total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  <div className="space-y-2">
                    {selectedVisit.requiredDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs"
                      >
                        <div>
                          <div className="font-semibold text-[#14243B]">
                            {doc.label}
                          </div>
                          {doc.uploadedFile ? (
                            <div className="mt-0.5 text-emerald-700 font-medium">
                              ✓ {doc.uploadedFile}
                            </div>
                          ) : (
                            <div className="mt-0.5 text-amber-600 font-medium">
                              Pending upload
                            </div>
                          )}
                        </div>
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-[#CA8E1F]">
                          <Upload className="h-3.5 w-3.5 text-[#B47B14]" />
                          {doc.uploadedFile ? "Replace" : "Upload"}
                          <input
                            type="file"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleUploadDoc(doc.id, file.name);
                            }}
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setDetailStep(1)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      ← Back to Step 1
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleSendToAdmin(selectedVisit.id);
                        setSelectedVisitId(null);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send to Admin for Approval
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
