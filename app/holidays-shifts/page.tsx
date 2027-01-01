"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  Moon,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { useAuthMe } from "../hooks/useAuthMe";
import {
  assignShift,
  createShift,
  deleteShift,
  fetchShifts,
  fetchUsers,
  getStoredAuth,
  getStoredOrganizationId,
  ShiftApiRecord,
  updateShift,
} from "../lib/api";

type ActiveTab = "holidays" | "shifts";
type HolidayFilter = "All" | "Upcoming" | "Ongoing Today" | "Past";
type ShiftFilter = "All" | "Morning" | "Evening/Night" | "Weekend Offs";

interface HolidayItem {
  id: string;
  name: string;
  description: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

interface ShiftItem {
  id: string;
  name: string;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  gracePeriodMinutes: number;
  weekOffs: string[];
  isActive: boolean;
}

const TODAY_ISO = "2026-12-30";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const INITIAL_HOLIDAYS: HolidayItem[] = [
  {
    id: "hol-101",
    name: "New Year's Day",
    description: "Official chamber and court administrative holiday.",
    startDate: "2027-01-01",
    endDate: "2027-01-01",
  },
  {
    id: "hol-102",
    name: "Republic Day",
    description: "National public holiday; all offices closed.",
    startDate: "2027-01-26",
    endDate: "2027-01-26",
  },
  {
    id: "hol-103",
    name: "Year-End Chamber Break",
    description: "Annual year-end recess for legal staff and associates.",
    startDate: "2026-12-30",
    endDate: "2026-12-30",
  },
  {
    id: "hol-104",
    name: "Christmas Day",
    description: "Gazetted festive holiday.",
    startDate: "2026-12-25",
    endDate: "2026-12-25",
  },
];

function getHolidayStatus(h: HolidayItem): "Upcoming" | "Ongoing Today" | "Past" {
  if (TODAY_ISO >= h.startDate && TODAY_ISO <= h.endDate) return "Ongoing Today";
  if (h.startDate > TODAY_ISO) return "Upcoming";
  return "Past";
}

function formatDateReadable(iso: string) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatTime12h(hhmm: string) {
  if (!hhmm) return "--:--";
  const [hStr, mStr] = hhmm.split(":");
  let h = Number(hStr);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${String(h).padStart(2, "0")}:${mStr} ${ampm}`;
}

function calcDurationHours(startTime: string, endTime: string) {
  if (!startTime || !endTime) return "0 hrs";
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let diffMins = eh * 60 + em - (sh * 60 + sm);
  if (diffMins < 0) diffMins += 24 * 60;
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  return mins === 0 ? `${hrs} hrs` : `${hrs} hrs ${mins} mins`;
}

function isMorningShift(startTime: string) {
  const [h] = startTime.split(":").map(Number);
  return h < 13;
}

export default function HolidaysShiftsPage() {
  const queryClient = useQueryClient();
  const { adminUser } = useAuthMe();
  const [hasToken, setHasToken] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>("holidays");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    const { token } = getStoredAuth();
    setHasToken(Boolean(token));
  }, []);

  // Holidays State
  const [holidays, setHolidays] = useState<HolidayItem[]>(INITIAL_HOLIDAYS);
  const [holidaySearch, setHolidaySearch] = useState("");
  const [holidayFilter, setHolidayFilter] = useState<HolidayFilter>("All");
  const [holidayModalOpen, setHolidayModalOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] = useState<HolidayItem | null>(null);
  const [holName, setHolName] = useState("");
  const [holStart, setHolStart] = useState(TODAY_ISO);
  const [holEnd, setHolEnd] = useState(TODAY_ISO);
  const [holDesc, setHolDesc] = useState("");

  // Shifts State (API-backed)
  const [shiftSearch, setShiftSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>("All");
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftItem | null>(null);
  const [deletingShift, setDeletingShift] = useState<ShiftItem | null>(null);
  const [assigningShift, setAssigningShift] = useState<ShiftItem | null>(null);
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([]);
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [assignValidationError, setAssignValidationError] = useState<
    string | null
  >(null);
  const [shiftName, setShiftName] = useState("");
  const [shiftOrgId, setShiftOrgId] = useState("");
  const [shiftStart, setShiftStart] = useState("10:00");
  const [shiftEnd, setShiftEnd] = useState("19:00");
  const [gracePeriod, setGracePeriod] = useState("15");
  const [shiftWeekOffs, setShiftWeekOffs] = useState<string[]>(["Sunday"]);
  const [shiftIsActive, setShiftIsActive] = useState(true);
  const [shiftValidationError, setShiftValidationError] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (adminUser?.organization_id && !shiftOrgId) {
      setShiftOrgId(String(adminUser.organization_id));
    }
  }, [adminUser, shiftOrgId]);

  const shiftsQuery = useQuery({
    queryKey: ["shifts"],
    queryFn: fetchShifts,
    enabled: hasToken,
    retry: false,
  });

  const shifts = useMemo<ShiftItem[]>(() => {
    const res = shiftsQuery.data;
    if (!res) return [];
    const rows: ShiftApiRecord[] = Array.isArray(res)
      ? res
      : res.shifts ?? res.data ?? [];

    return rows.map((row, idx) => {
      const id = String(row.id ?? `shift-${idx}`);
      const rawStart = row.start_time || row.startTime || "09:00";
      const rawEnd = row.end_time || row.endTime || "18:00";
      return {
        id,
        name: row.name || row.shift_name || `Shift #${id}`,
        startTime: rawStart.slice(0, 5),
        endTime: rawEnd.slice(0, 5),
        gracePeriodMinutes: Number(
          row.grace_period_minutes ?? row.gracePeriodMinutes ?? 15
        ),
        weekOffs: Array.isArray(row.week_off_days)
          ? row.week_off_days
          : Array.isArray(row.weekOffs)
          ? row.weekOffs
          : [],
        isActive:
          row.is_active !== undefined
            ? Boolean(row.is_active)
            : row.isActive !== undefined
            ? Boolean(row.isActive)
            : row.status
            ? row.status.toLowerCase() === "active"
            : true,
      };
    });
  }, [shiftsQuery.data]);

  const createShiftMutation = useMutation({
    mutationFn: createShift,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["shifts"] });
      setShiftModalOpen(false);
      setShiftValidationError(null);
      setToastMessage(res?.message || "Shift created successfully.");
      setTimeout(() => setToastMessage(null), 3200);
    },
  });

  const updateShiftMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateShift>[1];
    }) => updateShift(id, payload),
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["shifts"] });
      setShiftModalOpen(false);
      setShiftValidationError(null);
      setToastMessage(res?.message || "Shift updated successfully.");
      setTimeout(() => setToastMessage(null), 3200);
    },
  });

  const deleteShiftMutation = useMutation({
    mutationFn: deleteShift,
    onSuccess: async (res) => {
      await queryClient.invalidateQueries({ queryKey: ["shifts"] });
      setDeletingShift(null);
      setToastMessage(res?.message || "Shift deleted successfully.");
      setTimeout(() => setToastMessage(null), 3200);
    },
  });

  const storedOrgId =
    getStoredOrganizationId() ||
    (adminUser?.organization_id ? String(adminUser.organization_id) : "");

  const employeesQuery = useQuery({
    queryKey: ["users", "assign-shift", storedOrgId],
    queryFn: () =>
      fetchUsers({
        organization_id: storedOrgId || undefined,
        limit: 100,
      }),
    enabled: hasToken,
    retry: false,
  });

  const employeesList = useMemo(
    () => employeesQuery.data?.employees ?? [],
    [employeesQuery.data]
  );

  const filteredEmployees = useMemo(() => {
    const q = employeeSearch.trim().toLowerCase();
    if (!q) return employeesList;
    return employeesList.filter(
      (emp) =>
        emp.full_name.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q) ||
        (emp.role || "").toLowerCase().includes(q)
    );
  }, [employeesList, employeeSearch]);

  const assignShiftMutation = useMutation({
    mutationFn: assignShift,
    onSuccess: async (res) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["shifts"] }),
        queryClient.invalidateQueries({ queryKey: ["users", "assign-shift"] }),
      ]);
      setAssigningShift(null);
      setSelectedEmployeeIds([]);
      setAssignValidationError(null);
      setToastMessage(res?.message || "Shift assigned successfully.");
      setTimeout(() => setToastMessage(null), 3200);
    },
  });

  // Holiday Stats & Filtering
  const holidayStats = useMemo(() => {
    let upcoming = 0;
    let ongoing = 0;
    let past = 0;
    holidays.forEach((h) => {
      const s = getHolidayStatus(h);
      if (s === "Upcoming") upcoming++;
      else if (s === "Ongoing Today") ongoing++;
      else past++;
    });
    return { total: holidays.length, upcoming, ongoing, past };
  }, [holidays]);

  const filteredHolidays = useMemo(() => {
    return holidays.filter((h) => {
      const q = holidaySearch.toLowerCase();
      const matchesSearch =
        h.name.toLowerCase().includes(q) ||
        h.description.toLowerCase().includes(q);
      const status = getHolidayStatus(h);
      const matchesFilter =
        holidayFilter === "All" || status === holidayFilter;
      return matchesSearch && matchesFilter;
    });
  }, [holidays, holidaySearch, holidayFilter]);

  // Shift Stats & Filtering
  const shiftStats = useMemo(() => {
    const morning = shifts.filter((s) => isMorningShift(s.startTime)).length;
    const evening = shifts.length - morning;
    const weekendOffs = shifts.filter(
      (s) =>
        s.weekOffs.includes("Saturday") || s.weekOffs.includes("Sunday")
    ).length;
    return { total: shifts.length, morning, evening, weekendOffs };
  }, [shifts]);

  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      const q = shiftSearch.toLowerCase();
      const timeStr = `${formatTime12h(s.startTime)} ${formatTime12h(s.endTime)}`.toLowerCase();
      const offsStr = s.weekOffs.join(" ").toLowerCase();
      const matchesSearch =
        s.name.toLowerCase().includes(q) ||
        timeStr.includes(q) ||
        offsStr.includes(q);

      let matchesFilter = true;
      if (shiftFilter === "Morning") matchesFilter = isMorningShift(s.startTime);
      else if (shiftFilter === "Evening/Night")
        matchesFilter = !isMorningShift(s.startTime);
      else if (shiftFilter === "Weekend Offs")
        matchesFilter =
          s.weekOffs.includes("Saturday") || s.weekOffs.includes("Sunday");

      return matchesSearch && matchesFilter;
    });
  }, [shifts, shiftSearch, shiftFilter]);

  // Holiday Modal Handlers
  const openAddHoliday = () => {
    setEditingHoliday(null);
    setHolName("");
    setHolStart(TODAY_ISO);
    setHolEnd(TODAY_ISO);
    setHolDesc("");
    setHolidayModalOpen(true);
  };

  const openEditHoliday = (h: HolidayItem) => {
    setEditingHoliday(h);
    setHolName(h.name);
    setHolStart(h.startDate);
    setHolEnd(h.endDate);
    setHolDesc(h.description);
    setHolidayModalOpen(true);
  };

  const handleSaveHoliday = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holName.trim()) return;
    if (editingHoliday) {
      setHolidays((prev) =>
        prev.map((item) =>
          item.id === editingHoliday.id
            ? {
                ...item,
                name: holName.trim(),
                startDate: holStart,
                endDate: holEnd || holStart,
                description: holDesc.trim(),
              }
            : item
        )
      );
    } else {
      setHolidays((prev) => [
        {
          id: `hol-${Date.now()}`,
          name: holName.trim(),
          startDate: holStart,
          endDate: holEnd || holStart,
          description: holDesc.trim(),
        },
        ...prev,
      ]);
    }
    setHolidayModalOpen(false);
  };

  const handleDeleteHoliday = (id: string) => {
    setHolidays((prev) => prev.filter((item) => item.id !== id));
  };

  // Shift Modal Handlers
  const openCreateShift = () => {
    setEditingShift(null);
    setShiftName("");
    setShiftOrgId(
      adminUser?.organization_id ? String(adminUser.organization_id) : ""
    );
    setShiftStart("09:00");
    setShiftEnd("18:00");
    setGracePeriod("15");
    setShiftWeekOffs(["Sunday"]);
    setShiftIsActive(true);
    setShiftValidationError(null);
    createShiftMutation.reset();
    setShiftModalOpen(true);
  };

  const openEditShift = (s: ShiftItem) => {
    setEditingShift(s);
    setShiftName(s.name);
    setShiftStart(s.startTime);
    setShiftEnd(s.endTime);
    setGracePeriod(String(s.gracePeriodMinutes ?? 15));
    setShiftWeekOffs(s.weekOffs);
    setShiftIsActive(s.isActive);
    setShiftValidationError(null);
    createShiftMutation.reset();
    updateShiftMutation.reset();
    setShiftModalOpen(true);
  };

  const toggleWeekOff = (day: string) => {
    setShiftWeekOffs((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    setShiftValidationError(null);
    createShiftMutation.reset();
    updateShiftMutation.reset();

    if (!shiftName.trim()) {
      setShiftValidationError("Shift Name is required.");
      return;
    }
    if (!shiftStart || !shiftEnd) {
      setShiftValidationError("Start Time and End Time are required.");
      return;
    }

    const graceNum = Number(gracePeriod);
    if (gracePeriod === "" || Number.isNaN(graceNum) || graceNum < 0) {
      setShiftValidationError(
        "Grace Period must be a valid non-negative number of minutes."
      );
      return;
    }

    if (editingShift) {
      updateShiftMutation.mutate({
        id: editingShift.id,
        payload: {
          shift_name: shiftName.trim(),
          start_time: shiftStart,
          end_time: shiftEnd,
          grace_period_minutes: graceNum,
          week_off_days: shiftWeekOffs,
          is_active: shiftIsActive,
        },
      });
      return;
    }

    const orgId = (
      getStoredOrganizationId() ||
      shiftOrgId ||
      (adminUser?.organization_id ? String(adminUser.organization_id) : "")
    ).trim();

    if (!orgId) {
      setShiftValidationError(
        "Organization ID not found in localStorage. Please sign in again."
      );
      return;
    }

    createShiftMutation.mutate({
      organization_id: orgId,
      shift_name: shiftName.trim(),
      start_time: shiftStart,
      end_time: shiftEnd,
      grace_period_minutes: graceNum,
      week_off_days: shiftWeekOffs,
    });
  };

  const openDeleteShiftModal = (s: ShiftItem) => {
    deleteShiftMutation.reset();
    setDeletingShift(s);
  };

  const handleConfirmDeleteShift = () => {
    if (!deletingShift) return;
    deleteShiftMutation.mutate(deletingShift.id);
  };

  const openAssignShiftModal = (s: ShiftItem) => {
    setAssigningShift(s);
    setSelectedEmployeeIds(
      employeesList.filter((e) => e.shift_id === s.id).map((e) => e.id)
    );
    setEmployeeSearch("");
    setAssignValidationError(null);
    assignShiftMutation.reset();
  };

  const toggleEmployeeSelection = (empId: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(empId)
        ? prev.filter((id) => id !== empId)
        : [...prev, empId]
    );
  };

  const handleConfirmAssignShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assigningShift) return;
    setAssignValidationError(null);
    assignShiftMutation.reset();

    if (selectedEmployeeIds.length === 0) {
      setAssignValidationError("Please select at least one employee.");
      return;
    }

    assignShiftMutation.mutate({
      shift_id: assigningShift.id,
      ...(selectedEmployeeIds.length === 1
        ? { user_id: selectedEmployeeIds[0] }
        : {}),
      user_ids: selectedEmployeeIds,
    });
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14] border border-[#E6DFCE]">
            {activeTab === "holidays" ? (
              <Calendar className="h-5 w-5" />
            ) : (
              <Clock className="h-5 w-5" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#14243B] sm:text-2xl">
              {activeTab === "holidays"
                ? "Holiday Management"
                : "Shift Management"}
            </h1>
            <p className="mt-1 text-xs text-[#5C667A] sm:text-sm">
              {activeTab === "holidays"
                ? "Configure official organization holidays, festive breaks, and non-working day schedules."
                : "Configure organization work shifts, timings, working hours, and designated weekly offs."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={
            activeTab === "holidays" ? openAddHoliday : openCreateShift
          }
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          <span>
            {activeTab === "holidays" ? "Add Holiday" : "Create Shift"}
          </span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="inline-flex rounded-2xl border border-[#E6DFCE] bg-[#FAF7F0] p-1 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab("holidays")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "holidays"
              ? "bg-white text-[#14243B] shadow-xs"
              : "text-[#5C667A] hover:text-[#14243B]"
          }`}
        >
          <Calendar className="h-3.5 w-3.5 text-[#B47B14]" />
          <span>Holidays</span>
          <span className="rounded-full bg-[#FAF7F0] px-2 py-0.5 text-[11px] font-bold text-[#14243B] border border-[#E6DFCE]">
            {holidays.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("shifts")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            activeTab === "shifts"
              ? "bg-white text-[#14243B] shadow-xs"
              : "text-[#5C667A] hover:text-[#14243B]"
          }`}
        >
          <Clock className="h-3.5 w-3.5 text-[#B47B14]" />
          <span>Work Shifts</span>
          <span className="rounded-full bg-[#FAF7F0] px-2 py-0.5 text-[11px] font-bold text-[#14243B] border border-[#E6DFCE]">
            {shifts.length}
          </span>
        </button>
      </div>

      {/* HOLIDAYS TAB */}
      {activeTab === "holidays" && (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Total Holidays
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF7F0] text-[#B47B14]">
                  <Calendar className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#14243B]">
                {holidayStats.total}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Upcoming
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#B47B14]">
                {holidayStats.upcoming}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Ongoing Today
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {holidayStats.ongoing}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Past Holidays
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF7F0] text-[#6B7280]">
                  <Calendar className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#14243B]">
                {holidayStats.past}
              </p>
            </div>
          </div>

          {/* Search, Filter & Table Card */}
          <div className="overflow-hidden rounded-2xl border border-[#E6DFCE] bg-white shadow-xs">
            <div className="flex flex-col gap-3 border-b border-[#EFE9DA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A94A6]" />
                <input
                  type="text"
                  value={holidaySearch}
                  onChange={(e) => setHolidaySearch(e.target.value)}
                  placeholder="Search holiday name or description..."
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white py-2 pl-10 pr-4 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>

              <select
                aria-label="Filter holidays"
                value={holidayFilter}
                onChange={(e) =>
                  setHolidayFilter(e.target.value as HolidayFilter)
                }
                className="rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              >
                <option value="All">All Holidays ({holidays.length})</option>
                <option value="Upcoming">Upcoming</option>
                <option value="Ongoing Today">Ongoing Today</option>
                <option value="Past">Past</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EFE9DA] bg-[#FAF7F0]/70 text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                    <th className="px-5 py-3.5">#</th>
                    <th className="px-4 py-3.5">Holiday Name &amp; Description</th>
                    <th className="px-4 py-3.5">Schedule / Date Range</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DA] text-sm">
                  {filteredHolidays.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-[#6B7280]"
                      >
                        No holidays found. Click &apos;+ Add Holiday&apos; to
                        create one.
                      </td>
                    </tr>
                  ) : (
                    filteredHolidays.map((h, idx) => {
                      const status = getHolidayStatus(h);
                      const statusClass =
                        status === "Ongoing Today"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                          : status === "Upcoming"
                          ? "border-amber-200 bg-amber-50 text-amber-800"
                          : "border-slate-200 bg-slate-100 text-slate-600";

                      return (
                        <tr
                          key={h.id}
                          className="transition hover:bg-[#FAF7F0]/50"
                        >
                          <td className="px-5 py-4 text-xs font-semibold text-[#6B7280]">
                            {idx + 1}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-semibold text-[#14243B]">
                              {h.name}
                            </p>
                            {h.description && (
                              <p className="mt-0.5 text-xs text-[#6B7280]">
                                {h.description}
                              </p>
                            )}
                          </td>
                          <td className="px-4 py-4 text-xs font-medium text-[#14243B]">
                            {formatDateReadable(h.startDate)}
                            {h.endDate !== h.startDate
                              ? ` – ${formatDateReadable(h.endDate)}`
                              : ""}
                          </td>
                          <td className="px-4 py-4">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass}`}
                            >
                              {status}
                            </span>
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => openEditHoliday(h)}
                                title="Edit Holiday"
                                className="rounded-lg p-1.5 text-[#5C667A] transition hover:bg-[#FAF7F0] hover:text-[#14243B]"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteHoliday(h.id)}
                                title="Delete Holiday"
                                className="rounded-lg p-1.5 text-[#5C667A] transition hover:bg-rose-50 hover:text-rose-600"
                              >
                                <Trash2 className="h-4 w-4" />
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
          </div>
        </>
      )}

      {/* WORK SHIFTS TAB */}
      {activeTab === "shifts" && (
        <>
          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Total Shifts
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF7F0] text-[#14243B]">
                  <Clock className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#14243B]">
                {shiftStats.total}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Morning Shifts
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#B47B14]">
                  <Sun className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-[#B47B14]">
                {shiftStats.morning}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  Evening / Night
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <Moon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-indigo-600">
                {shiftStats.evening}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E6DFCE] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                  With Weekend Offs
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  <Check className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-emerald-600">
                {shiftStats.weekendOffs}
              </p>
            </div>
          </div>

          {/* Search, Filter & Table Card */}
          <div className="overflow-hidden rounded-2xl border border-[#E6DFCE] bg-white shadow-xs">
            <div className="flex flex-col gap-3 border-b border-[#EFE9DA] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A94A6]" />
                <input
                  type="text"
                  value={shiftSearch}
                  onChange={(e) => setShiftSearch(e.target.value)}
                  placeholder="Search shift name, timings, or off days..."
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white py-2 pl-10 pr-4 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>

              <select
                aria-label="Filter shifts"
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value as ShiftFilter)}
                className="rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2 text-xs font-semibold text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              >
                <option value="All">All Shifts ({shifts.length})</option>
                <option value="Morning">Morning Shifts</option>
                <option value="Evening/Night">Evening / Night</option>
                <option value="Weekend Offs">With Weekend Offs</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              {hasToken && shiftsQuery.isLoading ? (
                <div className="flex items-center justify-center gap-2 py-12 text-sm font-medium text-[#14243B]">
                  <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
                  <span>Loading work shifts...</span>
                </div>
              ) : shiftsQuery.isError ? (
                <div className="m-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    {shiftsQuery.error instanceof Error
                      ? shiftsQuery.error.message
                      : "Failed to load work shifts."}
                  </span>
                </div>
              ) : (
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[#EFE9DA] bg-[#FAF7F0]/70 text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                      <th className="px-5 py-3.5">#</th>
                      <th className="px-4 py-3.5">Shift Name</th>
                      <th className="px-4 py-3.5">Working Hours</th>
                      <th className="px-4 py-3.5">Designated Week Offs</th>
                      <th className="px-4 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFE9DA] text-sm">
                    {filteredShifts.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="px-5 py-12 text-center text-sm text-[#6B7280]"
                        >
                          No shifts found. Click &apos;+ Create Shift&apos; to add
                          one.
                        </td>
                      </tr>
                    ) : (
                      filteredShifts.map((s, idx) => {
                        const morning = isMorningShift(s.startTime);
                        return (
                          <tr
                            key={s.id}
                            className="transition hover:bg-[#FAF7F0]/50"
                          >
                            <td className="px-5 py-4 text-xs font-semibold text-[#6B7280]">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FAF7F0] text-[#B47B14] border border-[#E6DFCE]">
                                  <Clock className="h-4 w-4" />
                                </span>
                                <div>
                                  <p className="font-semibold text-[#14243B]">
                                    {s.name}
                                  </p>
                                  <p className="text-[11px] text-[#8A94A6]">
                                    Grace: {s.gracePeriodMinutes} mins
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14243B]">
                                {morning ? (
                                  <Sun className="h-3.5 w-3.5 text-[#B47B14]" />
                                ) : (
                                  <Moon className="h-3.5 w-3.5 text-indigo-600" />
                                )}
                                <span>
                                  {formatTime12h(s.startTime)} -{" "}
                                  {formatTime12h(s.endTime)}
                                </span>
                              </div>
                              <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6B7280]">
                                <Clock className="h-3 w-3" />
                                <span>
                                  {calcDurationHours(s.startTime, s.endTime)}{" "}
                                  duration
                                </span>
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {s.weekOffs.length === 0 ? (
                                  <span className="text-xs text-[#9AA3B2]">
                                    None
                                  </span>
                                ) : (
                                  s.weekOffs.map((day) => (
                                    <span
                                      key={day}
                                      className="rounded-lg border border-[#E6DFCE] bg-[#FAF7F0] px-2.5 py-1 text-xs font-medium text-[#14243B]"
                                    >
                                      {day}
                                    </span>
                                  ))
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${
                                  s.isActive
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-slate-200 bg-slate-100 text-slate-600"
                                }`}
                              >
                                {s.isActive ? "Active" : "Inactive"}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => openAssignShiftModal(s)}
                                  title="Assign Shift"
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#E6DFCE] bg-[#FAF7F0] px-2.5 py-1 text-xs font-semibold text-[#14243B] transition hover:border-[#B47B14] hover:bg-white"
                                >
                                  <UserPlus className="h-3.5 w-3.5 text-[#B47B14]" />
                                  <span>Assign</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openEditShift(s)}
                                  title="Edit Shift"
                                  className="rounded-lg p-1.5 text-[#5C667A] transition hover:bg-[#FAF7F0] hover:text-[#14243B]"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openDeleteShiftModal(s)}
                                  title="Delete Shift"
                                  className="rounded-lg p-1.5 text-[#5C667A] transition hover:bg-rose-50 hover:text-rose-600"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}

      {/* ADD / EDIT HOLIDAY MODAL */}
      {holidayModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setHolidayModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFE9DA] pb-4">
              <h2 className="text-lg font-bold text-[#14243B]">
                {editingHoliday ? "Edit Holiday" : "Add Holiday"}
              </h2>
              <button
                type="button"
                onClick={() => setHolidayModalOpen(false)}
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveHoliday} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Holiday Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={holName}
                  onChange={(e) => setHolName(e.target.value)}
                  placeholder="e.g. Republic Day"
                  className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                    Start Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={holStart}
                    onChange={(e) => setHolStart(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D9C5] px-3 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                    End Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={holEnd}
                    onChange={(e) => setHolEnd(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D9C5] px-3 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={holDesc}
                  onChange={(e) => setHolDesc(e.target.value)}
                  placeholder="Optional holiday notes..."
                  className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
                <button
                  type="button"
                  onClick={() => setHolidayModalOpen(false)}
                  className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105"
                >
                  {editingHoliday ? "Save Changes" : "Add Holiday"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CREATE / EDIT SHIFT DETAILS MODAL */}
      {shiftModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setShiftModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#EFE9DA] pb-4">
              <h2 className="text-lg font-bold text-[#14243B]">
                {editingShift ? "Edit Shift Details" : "Create New Shift"}
              </h2>
              <button
                type="button"
                onClick={() => setShiftModalOpen(false)}
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveShift} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Shift Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={shiftName}
                  onChange={(e) => setShiftName(e.target.value)}
                  placeholder="e.g. Morning Shift / General Day Shift"
                  className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                    Start Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={shiftStart}
                    onChange={(e) => setShiftStart(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                    End Time <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="time"
                    required
                    value={shiftEnd}
                    onChange={(e) => setShiftEnd(e.target.value)}
                    className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                  />
                </div>
              </div>

              {/* Calculated Duration Banner */}
              <div className="flex items-center justify-between rounded-xl border border-[#E6DFCE] bg-[#FAF7F0] px-4 py-2.5 text-xs font-semibold text-[#14243B]">
                <span>Calculated Duration:</span>
                <span className="text-sm font-bold text-[#B47B14]">
                  {calcDurationHours(shiftStart, shiftEnd)}
                </span>
              </div>

              {/* Designated Week Offs */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Designated Week Offs
                </label>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map((day) => {
                    const selected = shiftWeekOffs.includes(day);
                    return (
                      <button
                        key={day}
                        type="button"
                        onClick={() => toggleWeekOff(day)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                          selected
                            ? "border-[#14243B] bg-[#14243B] text-white shadow-xs"
                            : "border-[#E2D9C5] bg-white text-[#14243B] hover:border-[#B47B14] hover:bg-[#FAF7F0]"
                        }`}
                      >
                        {selected && <Check className="h-3.5 w-3.5 text-[#D99B26]" />}
                        <span>{day}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-xs text-[#6B7280]">
                  Select the regular weekly off-days for employees assigned to
                  this shift.
                </p>
              </div>

              {/* Grace Period & Active Status (Edit Shift) */}
              {editingShift && (
                <>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                      Grace Period (minutes)
                    </label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={gracePeriod}
                      onChange={(e) => setGracePeriod(e.target.value)}
                      className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-xl border border-[#E2D9C5] bg-[#FAF7F0]/70 px-4 py-2.5">
                    <div>
                      <span className="block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                        Active Status
                      </span>
                      <span className="text-[11px] text-[#6B7280]">
                        Enable or deactivate this work shift
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShiftIsActive((prev) => !prev)}
                      className={`rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                        shiftIsActive
                          ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                          : "border-slate-300 bg-slate-100 text-slate-600"
                      }`}
                    >
                      {shiftIsActive ? "Active" : "Inactive"}
                    </button>
                  </div>
                </>
              )}

              {(shiftValidationError ||
                createShiftMutation.isError ||
                updateShiftMutation.isError) && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>
                    {shiftValidationError ||
                      (createShiftMutation.error instanceof Error
                        ? createShiftMutation.error.message
                        : updateShiftMutation.error instanceof Error
                        ? updateShiftMutation.error.message
                        : "Failed to save shift.")}
                  </span>
                </div>
              )}

              <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
                <button
                  type="button"
                  onClick={() => setShiftModalOpen(false)}
                  className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={
                    createShiftMutation.isPending ||
                    updateShiftMutation.isPending
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
                >
                  {(createShiftMutation.isPending ||
                    updateShiftMutation.isPending) && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span>
                    {editingShift
                      ? updateShiftMutation.isPending
                        ? "Saving..."
                        : "Save Changes"
                      : createShiftMutation.isPending
                      ? "Creating..."
                      : "Create Shift"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE SHIFT CONFIRMATION MODAL */}
      {deletingShift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setDeletingShift(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DA] pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Delete Shift
                </h2>
                <p className="mt-0.5 text-xs text-[#5C667A]">
                  Are you sure you want to delete this work shift?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeletingShift(null)}
                aria-label="Close delete shift modal"
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#EFE9DA] bg-[#FAF7F0] p-4 text-xs">
              <p className="text-sm font-bold text-[#14243B]">
                {deletingShift.name}
              </p>
              <p className="mt-1 text-[#5C667A]">
                {formatTime12h(deletingShift.startTime)} -{" "}
                {formatTime12h(deletingShift.endTime)} • Grace:{" "}
                {deletingShift.gracePeriodMinutes} mins
              </p>
            </div>

            {deleteShiftMutation.isError && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  {deleteShiftMutation.error instanceof Error
                    ? deleteShiftMutation.error.message
                    : "Failed to delete shift."}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
              <button
                type="button"
                onClick={() => setDeletingShift(null)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteShiftMutation.isPending}
                onClick={handleConfirmDeleteShift}
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700 disabled:opacity-60"
              >
                {deleteShiftMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {deleteShiftMutation.isPending
                    ? "Deleting..."
                    : "Delete Shift"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ASSIGN SHIFT MODAL */}
      {assigningShift && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setAssigningShift(null)}
        >
          <form
            onSubmit={handleConfirmAssignShift}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DA] pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Assign Shift
                </h2>
                <p className="mt-0.5 text-xs text-[#5C667A]">
                  {assigningShift.name} • {formatTime12h(assigningShift.startTime)} -{" "}
                  {formatTime12h(assigningShift.endTime)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssigningShift(null)}
                aria-label="Close assign shift modal"
                className="rounded-xl p-1.5 text-[#6B7280] hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Employees */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8A94A6]" />
              <input
                type="text"
                value={employeeSearch}
                onChange={(e) => setEmployeeSearch(e.target.value)}
                placeholder="Search employees by name, email, or role..."
                className="w-full rounded-xl border border-[#E2D9C5] bg-white py-2 pl-10 pr-4 text-sm text-[#14243B] placeholder:text-[#9AA3B2] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
              />
            </div>

            {/* Employees List */}
            <div className="max-h-64 overflow-y-auto rounded-2xl border border-[#EFE9DA] divide-y divide-[#EFE9DA]">
              {employeesQuery.isLoading ? (
                <div className="flex items-center justify-center gap-2 py-8 text-xs font-medium text-[#5C667A]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
                  <span>Loading employees...</span>
                </div>
              ) : employeesQuery.isError ? (
                <div className="p-4 text-xs font-medium text-rose-600">
                  {employeesQuery.error instanceof Error
                    ? employeesQuery.error.message
                    : "Failed to load employees."}
                </div>
              ) : filteredEmployees.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#6B7280]">
                  No employees found.
                </div>
              ) : (
                filteredEmployees.map((emp) => {
                  const checked = selectedEmployeeIds.includes(emp.id);
                  const alreadyAssigned = emp.shift_id === assigningShift.id;
                  return (
                    <label
                      key={emp.id}
                      className={`flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-xs transition hover:bg-[#FAF7F0]/70 ${
                        checked ? "bg-[#FAF7F0]" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEmployeeSelection(emp.id)}
                          className="h-4 w-4 rounded border-[#D8CEB8] accent-[#B47B14]"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#14243B]">
                            {emp.full_name}
                          </p>
                          <p className="truncate text-[11px] text-[#6B7280]">
                            {emp.email} {emp.role ? `• ${emp.role}` : ""}
                          </p>
                        </div>
                      </div>
                      {alreadyAssigned && (
                        <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                          Assigned
                        </span>
                      )}
                    </label>
                  );
                })
              )}
            </div>

            {(assignValidationError || assignShiftMutation.isError) && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  {assignValidationError ||
                    (assignShiftMutation.error instanceof Error
                      ? assignShiftMutation.error.message
                      : "Failed to assign shift.")}
                </span>
              </div>
            )}

            <div className="flex items-center justify-between border-t border-[#EFE9DA] pt-4">
              <span className="text-xs font-medium text-[#5C667A]">
                {selectedEmployeeIds.length} employee
                {selectedEmployeeIds.length === 1 ? "" : "s"} selected
              </span>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setAssigningShift(null)}
                  className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={assignShiftMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
                >
                  {assignShiftMutation.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  )}
                  <span>
                    {assignShiftMutation.isPending
                      ? "Assigning..."
                      : "Assign Shift"}
                  </span>
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
