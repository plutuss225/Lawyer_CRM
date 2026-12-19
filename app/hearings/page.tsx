"use client";

import React, { useMemo, useState } from "react";
import { PlusIcon } from "../components/Icons";
import { useCRM } from "../context/CRMContext";
import { CaseRecord } from "../types/crm";

type CalendarView = "Day" | "Week" | "Month";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function HearingsPage() {
  const { cases, setSelectedCase, setIsAddModalOpen, getAdvocateName } =
    useCRM();

  const [view, setView] = useState<CalendarView>("Month");
  const [year, setYear] = useState(2026);
  const [month, setMonth] = useState(11); // 0-indexed: 11 = December
  const [selectedDay, setSelectedDay] = useState(17);

  // Map YYYY-MM-DD -> list of { caseItem, time, court }
  const hearingsByDate = useMemo(() => {
    const map: Record<
      string,
      { caseItem: CaseRecord; time: string; court: string }[]
    > = {};

    cases.forEach((c) => {
      if (c.nextHearingDate) {
        if (!map[c.nextHearingDate]) map[c.nextHearingDate] = [];
        map[c.nextHearingDate].push({
          caseItem: c,
          time: c.hearings[0]?.time || "10:30 AM",
          court: c.court,
        });
      }
      c.hearings.forEach((h) => {
        if (h.date && h.date !== c.nextHearingDate) {
          if (!map[h.date]) map[h.date] = [];
          map[h.date].push({
            caseItem: c,
            time: h.time,
            court: h.court,
          });
        }
      });
    });

    return map;
  }, [cases]);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  const formatDateKey = (d: number) =>
    `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

  // Week days around selectedDay
  const weekDays = useMemo(() => {
    const start = Math.max(1, selectedDay - 3);
    const end = Math.min(daysInMonth, start + 6);
    const arr: number[] = [];
    for (let d = start; d <= end; d++) arr.push(d);
    return arr;
  }, [selectedDay, daysInMonth]);

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold text-[#14243B]">
            Hearing Calendar
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Day / Week / Month Toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-1 shadow-xs">
            {(["Day", "Week", "Month"] as CalendarView[]).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  view === v
                    ? "bg-[#14243B] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#C5A065] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#b38e54] transition"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Schedule Hearing</span>
          </button>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl shadow-xs overflow-hidden">
        {/* Month Navigation */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <button
            onClick={prevMonth}
            className="rounded-lg border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            ‹
          </button>
          <h3 className="text-lg font-bold text-[#14243B]">
            {MONTH_NAMES[month]} {year}
          </h3>
          <button
            onClick={nextMonth}
            className="rounded-lg border border-slate-200 px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            ›
          </button>
        </div>

        {/* MONTH VIEW */}
        {view === "Month" && (
          <div className="overflow-x-auto">
            <div className="min-w-[640px]">
            <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50/70">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="px-3 py-2.5 text-center text-xs font-semibold text-slate-500"
                >
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div
                  key={`empty-${idx}`}
                  className="min-h-[120px] bg-slate-50/40 p-2"
                />
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(
                (day) => {
                  const dateKey = formatDateKey(day);
                  const dayHearings = hearingsByDate[dateKey] || [];
                  const isToday =
                    year === 2026 && month === 11 && day === 17;

                  return (
                    <div
                      key={day}
                      onClick={() => setSelectedDay(day)}
                      className={`min-h-[120px] p-2 transition hover:bg-slate-50/60 ${
                        isToday ? "bg-blue-50/30" : "bg-white"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                            isToday
                              ? "bg-[#14243B] text-white"
                              : "text-slate-700"
                          }`}
                        >
                          {day}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        {dayHearings.map((item, idx) => {
                          const isHighCourt = item.court
                            .toLowerCase()
                            .includes("high");
                          return (
                            <button
                              key={`${item.caseItem.id}-${idx}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedCase(item.caseItem);
                              }}
                              className={`w-full rounded-lg border p-2 text-left transition hover:shadow-sm ${
                                isHighCourt
                                  ? "border-amber-200 bg-[#F7E6C9]/80 text-[#5C4318]"
                                  : "border-blue-200 bg-[#DCE8FB]/80 text-[#1B3A6B]"
                              }`}
                            >
                              <p className="text-[11px] font-bold">
                                {item.time}
                              </p>
                              <p className="truncate text-xs font-bold">
                                {item.caseItem.title}
                              </p>
                              <p className="truncate text-[11px] opacity-80">
                                {item.court}
                              </p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
              )}
            </div>
            </div>
          </div>
        )}

        {/* WEEK VIEW */}
        {view === "Week" && (
          <div className="grid grid-cols-1 sm:grid-cols-7 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            {weekDays.map((day) => {
              const dateKey = formatDateKey(day);
              const dayHearings = hearingsByDate[dateKey] || [];
              return (
                <div key={day} className="min-h-[220px] p-3">
                  <p className="text-xs font-bold text-[#14243B] mb-2">
                    {MONTH_NAMES[month].slice(0, 3)} {day}
                  </p>
                  <div className="space-y-2">
                    {dayHearings.length === 0 ? (
                      <p className="text-xs text-slate-400">No hearings</p>
                    ) : (
                      dayHearings.map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedCase(item.caseItem)}
                          className="w-full rounded-lg border border-blue-200 bg-[#DCE8FB]/80 p-2.5 text-left hover:shadow-sm"
                        >
                          <p className="text-[11px] font-bold text-[#1B3A6B]">
                            {item.time}
                          </p>
                          <p className="text-xs font-bold text-[#14243B]">
                            {item.caseItem.title}
                          </p>
                          <p className="text-[11px] text-slate-600">
                            {item.court}
                          </p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* DAY VIEW */}
        {view === "Day" && (
          <div className="p-6 space-y-3">
            <h4 className="text-sm font-bold text-[#14243B]">
              Hearings on {MONTH_NAMES[month]} {selectedDay}, {year}
            </h4>
            {(hearingsByDate[formatDateKey(selectedDay)] || []).length === 0 ? (
              <p className="text-sm text-slate-500">
                No hearings scheduled for this date.
              </p>
            ) : (
              (hearingsByDate[formatDateKey(selectedDay)] || []).map(
                (item, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedCase(item.caseItem)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 text-left hover:bg-slate-100"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#4B83E5]">
                        {item.time} • {item.court}
                      </p>
                      <p className="text-base font-bold text-[#14243B]">
                        {item.caseItem.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        Client: {item.caseItem.clientName} • Advocate:{" "}
                        {getAdvocateName(item.caseItem.assignedAdvocateId)}
                      </p>
                    </div>
                    <span className="rounded-lg bg-[#14243B] px-3 py-1.5 text-xs font-semibold text-white">
                      View Client &amp; Case
                    </span>
                  </button>
                )
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
}
