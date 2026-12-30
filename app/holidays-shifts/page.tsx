"use client";

import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Moon,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";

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
  weekOffs: string[];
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

const INITIAL_SHIFTS: ShiftItem[] = [
  {
    id: "40232b22",
    name: "Morning Chamber Shift",
    startTime: "10:00",
    endTime: "19:00",
    weekOffs: ["Thursday"],
  },
  {
    id: "fde5eaff",
    name: "Court Filing Shift",
    startTime: "09:00",
    endTime: "18:00",
    weekOffs: ["Sunday"],
  },
  {
    id: "8c91a410",
    name: "Standard Office Shift",
    startTime: "09:30",
    endTime: "18:30",
    weekOffs: ["Saturday", "Sunday"],
  },
  {
    id: "7b12c904",
    name: "Client Desk Evening Shift",
    startTime: "14:00",
    endTime: "22:00",
    weekOffs: ["Sunday"],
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
  const [activeTab, setActiveTab] = useState<ActiveTab>("holidays");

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

  // Shifts State
  const [shifts, setShifts] = useState<ShiftItem[]>(INITIAL_SHIFTS);
  const [shiftSearch, setShiftSearch] = useState("");
  const [shiftFilter, setShiftFilter] = useState<ShiftFilter>("All");
  const [shiftModalOpen, setShiftModalOpen] = useState(false);
  const [editingShift, setEditingShift] = useState<ShiftItem | null>(null);
  const [shiftName, setShiftName] = useState("");
  const [shiftStart, setShiftStart] = useState("10:00");
  const [shiftEnd, setShiftEnd] = useState("19:00");
  const [shiftWeekOffs, setShiftWeekOffs] = useState<string[]>(["Sunday"]);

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
    setShiftStart("10:00");
    setShiftEnd("19:00");
    setShiftWeekOffs(["Sunday"]);
    setShiftModalOpen(true);
  };

  const openEditShift = (s: ShiftItem) => {
    setEditingShift(s);
    setShiftName(s.name);
    setShiftStart(s.startTime);
    setShiftEnd(s.endTime);
    setShiftWeekOffs(s.weekOffs);
    setShiftModalOpen(true);
  };

  const toggleWeekOff = (day: string) => {
    setShiftWeekOffs((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const handleSaveShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shiftName.trim()) return;
    if (editingShift) {
      setShifts((prev) =>
        prev.map((item) =>
          item.id === editingShift.id
            ? {
                ...item,
                name: shiftName.trim(),
                startTime: shiftStart,
                endTime: shiftEnd,
                weekOffs: shiftWeekOffs,
              }
            : item
        )
      );
    } else {
      setShifts((prev) => [
        {
          id: Math.random().toString(16).slice(2, 10),
          name: shiftName.trim(),
          startTime: shiftStart,
          endTime: shiftEnd,
          weekOffs: shiftWeekOffs,
        },
        ...prev,
      ]);
    }
    setShiftModalOpen(false);
  };

  const handleDeleteShift = (id: string) => {
    setShifts((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5 pb-10">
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
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EFE9DA] bg-[#FAF7F0]/70 text-[11px] font-bold uppercase tracking-wider text-[#5C667A]">
                    <th className="px-5 py-3.5">#</th>
                    <th className="px-4 py-3.5">Shift Name</th>
                    <th className="px-4 py-3.5">Working Hours</th>
                    <th className="px-4 py-3.5">Designated Week Offs</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFE9DA] text-sm">
                  {filteredShifts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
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
                                  ID: {s.id}...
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
                          <td className="px-5 py-4">
                            <div className="flex items-center justify-end gap-2">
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
                                onClick={() => handleDeleteShift(s.id)}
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
                {editingShift ? "Edit Shift Details" : "Create Shift"}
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
                  placeholder="e.g. Morning Chamber Shift"
                  className="w-full rounded-xl border border-[#E2D9C5] px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none focus:ring-2 focus:ring-[#B47B14]/20"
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
                  className="rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105"
                >
                  {editingShift ? "Save Changes" : "Create Shift"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
