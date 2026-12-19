"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useCRM } from "../context/CRMContext";
import { PlusIcon, SearchIcon } from "../components/Icons";

export default function AdvocatesPage() {
  const { advocates, cases, setSelectedCase, setIsAddModalOpen } = useCRM();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedAdvId, setSelectedAdvId] = useState(advocates[0]?.id || "");
  const [drawerTab, setDrawerTab] = useState<"Profile" | "Cases" | "Activity">(
    "Profile"
  );
  const detailPanelRef = useRef<HTMLDivElement | null>(null);

  const handleSelectAdvocate = (
    id: string,
    tab?: "Profile" | "Cases" | "Activity"
  ) => {
    setSelectedAdvId(id);
    if (tab) setDrawerTab(tab);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      requestAnimationFrame(() => {
        detailPanelRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    }
  };

  const filteredAdvocates = useMemo(() => {
    const q = search.toLowerCase();
    return advocates.filter((a) => {
      const matchesSearch =
        !q ||
        a.name.toLowerCase().includes(q) ||
        a.role.toLowerCase().includes(q) ||
        a.specialization.toLowerCase().includes(q);
      const matchesRole = roleFilter === "All" || a.role === roleFilter;
      return matchesSearch && matchesRole;
    });
  }, [advocates, search, roleFilter]);

  const selectedAdv =
    advocates.find((a) => a.id === selectedAdvId) || advocates[0];

  const selectedAdvCases = useMemo(
    () => cases.filter((c) => c.assignedAdvocateId === selectedAdv?.id),
    [cases, selectedAdv]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="text-xs font-medium text-slate-500 hover:text-[#14243B]"
          >
            ← Back to Dashboard
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14243B] text-[#C5A065] border border-[#C5A065]/40 text-lg">
              👥
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#14243B]">
                Advocates &amp; Staff
              </h2>
              <p className="text-xs text-slate-500">
                Manage your team of advocates and staff members
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#CB8F1F] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#B47B14] transition"
        >
          <PlusIcon className="w-4 h-4" />
          <span>Add Member</span>
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 text-lg">
            ⚖️
          </div>
          <div>
            <p className="text-xl font-bold text-[#14243B]">
              {advocates.length}
            </p>
            <p className="text-xs text-slate-500">Advocates</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600 text-lg">
            🧑‍💼
          </div>
          <div>
            <p className="text-xl font-bold text-[#14243B]">3</p>
            <p className="text-xs text-slate-500">Staff Members</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 text-lg">
            🎓
          </div>
          <div>
            <p className="text-xl font-bold text-[#14243B]">1</p>
            <p className="text-xs text-slate-500">Interns</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-4 shadow-xs">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-[#14243B] text-lg">
            💼
          </div>
          <div>
            <p className="text-xl font-bold text-[#14243B]">
              {advocates.length + 4}
            </p>
            <p className="text-xs text-slate-500">Total Members</p>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/45 backdrop-blur-2xl p-3 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, role or specialization..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-[#14243B] focus:bg-white/45 backdrop-blur-2xl focus:outline-none"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white/45 backdrop-blur-2xl px-3 py-2 text-xs font-medium"
        >
          <option value="All">All Roles</option>
          <option value="Managing Partner">Managing Partner</option>
          <option value="Senior Advocate">Senior Advocate</option>
          <option value="Associate Advocate">Associate Advocate</option>
          <option value="Junior Advocate">Junior Advocate</option>
        </select>
      </div>

      {/* Main Grid + Right Detail Drawer */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Advocate Cards */}
        <div className="lg:col-span-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filteredAdvocates.map((adv) => {
            const isSelected = adv.id === selectedAdv?.id;
            const advCasesCount = cases.filter(
              (c) => c.assignedAdvocateId === adv.id
            ).length;
            return (
              <div
                key={adv.id}
                onClick={() => handleSelectAdvocate(adv.id)}
                className={`cursor-pointer rounded-2xl border border-l-4 border-l-[#C5A065] bg-white/45 backdrop-blur-2xl p-4 shadow-xs transition ${
                  isSelected
                    ? "border-[#C5A065] ring-1 ring-[#C5A065]/30"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-start justify-between">
                  <img
                    src={`/images/${adv.id}.jpg`}
                    alt={adv.name}
                    className="h-12 w-12 rounded-full object-cover border border-slate-200"
                  />
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Active
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-[#14243B]">
                  Adv. {adv.name}
                </h3>
                <p className="text-xs text-slate-500">{adv.role}</p>

                <div className="mt-3 space-y-1 text-xs text-slate-600">
                  <p>📞 {adv.phone}</p>
                  <p className="truncate">✉️ {adv.email}</p>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
                    {adv.specialization.split("&")[0].trim()}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {advCasesCount} case(s)
                  </span>
                </div>

                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectAdvocate(adv.id, "Profile");
                    }}
                    className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                  >
                    👁️ View
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectAdvocate(adv.id, "Cases");
                    }}
                    className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                  >
                    ⚖️ Cases ({advCasesCount})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Member Detail Panel */}
        {selectedAdv && (
          <div
            ref={detailPanelRef}
            className="lg:col-span-4 scroll-mt-20 rounded-2xl border border-slate-200 border-t-4 border-t-[#C5A065] bg-white/45 backdrop-blur-2xl p-5 shadow-xs h-fit lg:sticky lg:top-20"
          >
            <div className="flex items-center gap-4">
              <img
                src={`/images/${selectedAdv.id}.jpg`}
                alt={selectedAdv.name}
                className="h-16 w-16 rounded-full object-cover border border-slate-200"
              />
              <div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Active
                </span>
                <h3 className="mt-1 text-lg font-bold text-[#14243B]">
                  Adv. {selectedAdv.name}
                </h3>
                <p className="text-xs text-slate-500">{selectedAdv.role}</p>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-5 flex gap-5 border-b border-slate-200 text-xs font-semibold">
              {(["Profile", "Cases", "Activity"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setDrawerTab(t)}
                  className={`pb-2.5 border-b-2 transition ${
                    drawerTab === t
                      ? "border-[#C5A065] text-[#14243B]"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t === "Cases" ? `Cases (${selectedAdvCases.length})` : t}
                </button>
              ))}
            </div>

            {drawerTab === "Profile" && (
              <div className="mt-4 space-y-4 text-xs">
                <div className="space-y-2 text-slate-700">
                  <p>📞 {selectedAdv.phone}</p>
                  <p>✉️ {selectedAdv.email}</p>
                  <p>⚖️ {selectedAdv.specialization}</p>
                  <p>🪪 Bar Council ID: {selectedAdv.barCouncilId}</p>
                </div>

                <div>
                  <p className="font-bold text-[#14243B] mb-1">About</p>
                  <p className="text-slate-600 leading-relaxed">
                    Experienced advocate specializing in{" "}
                    {selectedAdv.specialization.toLowerCase()} with active
                    appearances across District &amp; High Courts.
                  </p>
                </div>

                <div className="pt-2 space-y-2">
                  <p className="font-bold text-[#14243B]">Quick Actions</p>
                  <button
                    onClick={() => setDrawerTab("Cases")}
                    className="w-full rounded-xl bg-[#14243B] py-2.5 text-xs font-semibold text-white hover:bg-[#1e3556]"
                  >
                    📅 View Assigned Cases ({selectedAdvCases.length})
                  </button>
                </div>
              </div>
            )}

            {drawerTab === "Cases" && (
              <div className="mt-4 space-y-2">
                {selectedAdvCases.length === 0 ? (
                  <p className="text-xs text-slate-400">
                    No cases currently assigned.
                  </p>
                ) : (
                  selectedAdvCases.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCase(c)}
                      className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-left hover:bg-slate-100"
                    >
                      <div>
                        <p className="text-xs font-bold text-[#14243B]">
                          {c.title}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {c.caseNumber} • {c.court}
                        </p>
                      </div>
                      <span className="text-[11px] font-semibold text-[#4B83E5]">
                        Open →
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {drawerTab === "Activity" && (
              <div className="mt-4 space-y-2 text-xs text-slate-600">
                <p>• Active member of LegalDesk litigation team.</p>
                <p>
                  • Currently managing {selectedAdvCases.length} case(s).
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
