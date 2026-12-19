"use client";

import React, { useMemo, useState } from "react";
import { useCRM } from "../context/CRMContext";

export default function CasesPage() {
  const { cases, advocates, searchQuery, setSelectedCase, getAdvocateName } =
    useCRM();
  const [statusFilter, setStatusFilter] = useState("All");
  const [advocateFilter, setAdvocateFilter] = useState("All");

  const filteredCases = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return cases.filter((c) => {
      const matchesSearch =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.clientName.toLowerCase().includes(q) ||
        c.caseNumber.toLowerCase().includes(q) ||
        c.acts.some((a) => a.toLowerCase().includes(q));
      const matchesStatus =
        statusFilter === "All" || c.currentStatus === statusFilter;
      const matchesAdvocate =
        advocateFilter === "All" || c.assignedAdvocateId === advocateFilter;
      return matchesSearch && matchesStatus && matchesAdvocate;
    });
  }, [cases, searchQuery, statusFilter, advocateFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#14243B]">
            Cases &amp; Assignments
          </h2>
          <p className="text-sm text-slate-500">
            Manage case status, assign advocates, log hearings &amp; documents
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white/65 backdrop-blur-2xl px-3 py-2 text-xs font-medium"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Hearing Scheduled">Hearing Scheduled</option>
            <option value="Pending Filing">Pending Filing</option>
            <option value="Closed">Closed</option>
          </select>
          <select
            value={advocateFilter}
            onChange={(e) => setAdvocateFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white/65 backdrop-blur-2xl px-3 py-2 text-xs font-medium"
          >
            <option value="All">All Advocates</option>
            {advocates.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filteredCases.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-5 shadow-xs hover:border-[#B89B72] transition"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#B89B72]">
                  {c.caseNumber} • {c.caseType}
                </span>
                <h3 className="text-lg font-bold text-[#14243B]">{c.title}</h3>
                <p className="text-xs text-slate-500">
                  Client: {c.clientName} • {c.court}
                </p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  c.currentStatus === "Closed"
                    ? "bg-slate-100 text-slate-600"
                    : "bg-blue-50 text-blue-700"
                }`}
              >
                {c.currentStatus}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.acts.map((act, i) => (
                <span
                  key={i}
                  className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                >
                  {act}
                </span>
              ))}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs">
              <div>
                <span className="text-slate-400">Advocate: </span>
                <span className="font-semibold text-slate-700">
                  {getAdvocateName(c.assignedAdvocateId)}
                </span>
              </div>
              <div>
                <span className="text-slate-400">Next Hearing: </span>
                <span className="font-semibold text-[#14243B]">
                  {c.nextHearingDate || "—"}
                </span>
              </div>
              <button
                onClick={() => setSelectedCase(c)}
                className="rounded-lg bg-[#14243B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1e3556]"
              >
                Open Case &amp; Hearings
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
