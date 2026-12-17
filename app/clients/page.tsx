"use client";

import React, { useMemo } from "react";
import { PlusIcon } from "../components/Icons";
import { useCRM } from "../context/CRMContext";

export default function ClientsPage() {
  const {
    cases,
    searchQuery,
    setIsAddModalOpen,
    setSelectedCase,
    getAdvocateName,
  } = useCRM();

  const filteredCases = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return cases.filter(
      (c) =>
        !q ||
        c.clientName.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.caseNumber.toLowerCase().includes(q)
    );
  }, [cases, searchQuery]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#14243B]">Clients</h2>
          <p className="text-sm text-slate-500">
            All registered clients, their cases &amp; assigned advocates
          </p>
        </div>
        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#14243B] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1e3556]"
        >
          <PlusIcon className="w-4 h-4" />
          Add Client
        </button>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Client Name</th>
              <th className="px-5 py-3.5">Contact</th>
              <th className="px-5 py-3.5">Case Title</th>
              <th className="px-5 py-3.5">Case Type</th>
              <th className="px-5 py-3.5">Assigned Advocate</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredCases.map((c) => (
              <tr
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className="cursor-pointer hover:bg-slate-50"
              >
                <td className="px-5 py-3.5 font-semibold text-[#14243B]">
                  {c.clientName}
                </td>
                <td className="px-5 py-3.5 text-slate-600">
                  <div>{c.clientPhone}</div>
                  <div className="text-xs text-slate-400">{c.clientEmail}</div>
                </td>
                <td className="px-5 py-3.5 font-medium text-[#4B83E5]">
                  {c.title}
                </td>
                <td className="px-5 py-3.5">{c.caseType}</td>
                <td className="px-5 py-3.5">
                  {getAdvocateName(c.assignedAdvocateId)}
                </td>
                <td className="px-5 py-3.5">
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {c.currentStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
