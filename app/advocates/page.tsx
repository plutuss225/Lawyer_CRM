"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { useCRM } from "../context/CRMContext";
import { CloseIcon, PlusIcon, SearchIcon } from "../components/Icons";
import { ApiEmployeeUser, fetchUsers, getStoredAuth } from "../lib/api";

type DepartmentName =
  | "Conveyancing Team"
  | "Registration Team"
  | "Court Team"
  | "Intern"
  | "Account / Admin";

interface TeamMember {
  id: string;
  name: string;
  department: DepartmentName;
  role: string;
  phone: string;
  email: string;
  specialization: string;
  avatarUrl?: string;
  linkedAdvocateId?: string;
  accountStatus?: string;
  emailVerified?: number;
  lastLogin?: string | null;
  createdAt?: string;
  shiftId?: string | null;
}

const MALE_NAMES = new Set([
  "Sagar Pujari",
  "Vikas Dandge",
  "Prashant Gosavi",
  "Pawan Deshmukh",
  "Vishal Pawar",
  "Yogesh Gaikwad",
  "Nitin Wable",
  "Sagar Sir",
  "Vaibhav Wable",
  "Vrushabh Gaikwad",
  "Pranav Navale",
]);

function getStaffAvatar(name: string, index: number): string {
  if (name === "Manju Shamdasani") return "/images/manju-shamdasani.jpg";
  if (MALE_NAMES.has(name)) {
    return index % 2 === 0 ? "/images/adv-1.jpg" : "/images/adv-3.jpg";
  }
  return index % 2 === 0 ? "/images/adv-2.jpg" : "/images/adv-4.jpg";
}

const DEPARTMENT_MEMBERS: TeamMember[] = [
  // Conveyancing Team (12)
  ...[
    "Tamanna Rohra",
    "Manju Shamdasani",
    "Payal Nagrani",
    "Deepali Chingunde",
    "Priya Gavhane",
    "Dipali Gosavi",
    "Juhi Apar",
    "Ria Madhwani",
    "Madhavi Deshpande",
    "Sagar Pujari",
    "Tejaswee Jagdale",
    "Vikas Dandge",
  ].map((name, i) => ({
    id: `conv-${i + 1}`,
    name,
    department: "Conveyancing Team" as const,
    role: "Conveyancing Executive",
    phone: `+91 98230 10${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Conveyancing & Property Documentation",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Registration Team (6)
  ...[
    "Prashant Gosavi",
    "Pawan Deshmukh",
    "Vishal Pawar",
    "Yogesh Gaikwad",
    "Nitin Wable",
    "Sagar Sir",
  ].map((name, i) => ({
    id: `reg-${i + 1}`,
    name,
    department: "Registration Team" as const,
    role: "Registration Specialist",
    phone: `+91 98231 20${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Sub-Registrar & Stamp Duty",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Court Team (6)
  ...[
    "Vaibhav Wable",
    "Vrushabh Gaikwad",
    "Pranav Navale",
    "Srushti Bhishikar",
    "Rajshri Madake",
    "Kimaya Wable",
  ].map((name, i) => ({
    id: `court-${i + 1}`,
    name,
    department: "Court Team" as const,
    role: "Court Advocate / Clerk",
    phone: `+91 98232 30${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Civil & Criminal Litigation",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Intern (4)
  ...["Perl", "Shrutika Kate", "Kimaya Wable", "Rajshri Madake"].map(
    (name, i) => ({
      id: `intern-${i + 1}`,
      name,
      department: "Intern" as const,
      role: "Legal Intern",
      phone: `+91 98233 40${String(i + 10).padStart(2, "0")}`,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
      specialization: "Legal Research & Drafting",
      avatarUrl: getStaffAvatar(name, i),
    })
  ),

  // Account / Admin (1)
  {
    id: "admin-1",
    name: "Shilpa Khedkar",
    department: "Account / Admin",
    role: "Accounts & Admin Manager",
    phone: "+91 98234 50101",
    email: "shilpa.khedkar@legaldesk.in",
    specialization: "Billing, Accounts & Office Administration",
    avatarUrl: getStaffAvatar("Shilpa Khedkar", 0),
  },
];

const DEPARTMENTS: DepartmentName[] = [
  "Conveyancing Team",
  "Registration Team",
  "Court Team",
  "Intern",
  "Account / Admin",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export default function AdvocatesPage() {
  const { cases, setSelectedCase, setIsAddModalOpen } = useCRM();
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<
    "All" | DepartmentName
  >("All");
  const [accountStatus, setAccountStatus] = useState<
    "" | "active" | "inactive"
  >("active");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const storedAuth = getStoredAuth();
  const organizationId =
    storedAuth.user?.organization_id ||
    "6ef45d44-69e8-407a-ac12-723a7dfaaf29";

  const usersQuery = useQuery({
    queryKey: [
      "users",
      organizationId,
      debouncedSearch,
      accountStatus,
      page,
      limit,
    ],
    queryFn: () =>
      fetchUsers({
        organization_id: organizationId,
        search: debouncedSearch || undefined,
        account_status: accountStatus || undefined,
        page,
        limit,
      }),
  });

  const apiMembers: TeamMember[] = useMemo(() => {
    const rawList: ApiEmployeeUser[] = usersQuery.data?.employees ?? [];
    return rawList.map((u, i) => {
      const displayName = u.full_name || "Employee";
      const dept = (DEPARTMENTS.find(
        (d) => d.toLowerCase() === (u.department || "").toLowerCase()
      ) || "Conveyancing Team") as DepartmentName;
      return {
        id: String(u.id),
        name: displayName,
        department: dept,
        role: u.role || "Team Member",
        phone: u.phone || "—",
        email: u.email || "—",
        specialization: u.department || "Legal Practice",
        avatarUrl: u.profile_image || getStaffAvatar(displayName, i),
        accountStatus: u.account_status,
        emailVerified: u.email_verified,
        lastLogin: u.last_login,
        createdAt: u.created_at,
        shiftId: u.shift_id,
      };
    });
  }, [usersQuery.data]);

  const activeSourceMembers = usersQuery.isSuccess
    ? apiMembers
    : DEPARTMENT_MEMBERS;

  const [selectedMemberId, setSelectedMemberId] = useState(
    DEPARTMENT_MEMBERS[0].id
  );
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"Profile" | "Cases" | "Activity">(
    "Profile"
  );

  const handleSelectMember = (
    id: string,
    tab?: "Profile" | "Cases" | "Activity"
  ) => {
    setSelectedMemberId(id);
    setDrawerTab(tab ?? "Profile");
    setIsDetailModalOpen(true);
  };

  const filteredMembers = useMemo(() => {
    const q = search.toLowerCase();
    return activeSourceMembers.filter((m) => {
      const matchesSearch =
        usersQuery.isSuccess ||
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === "All" || m.department === departmentFilter;
      return matchesSearch && matchesDept;
    });
  }, [activeSourceMembers, usersQuery.isSuccess, search, departmentFilter]);

  const selectedMember =
    activeSourceMembers.find((m) => m.id === selectedMemberId) ||
    activeSourceMembers[0] ||
    DEPARTMENT_MEMBERS[0];

  const selectedMemberCases = useMemo(() => {
    return cases.slice(0, 2);
  }, [cases]);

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
                Employees &amp; Staff Directory
              </h2>
              <p className="text-xs text-slate-500">
                Browse departments: Conveyancing, Registration, Court Team,
                Interns &amp; Account / Admin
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

      {/* Department KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => setDepartmentFilter("All")}
          className={`rounded-2xl border bg-white/75 backdrop-blur-md p-3.5 text-left shadow-xs transition ${departmentFilter === "All"
            ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
            : "border-slate-200 hover:border-slate-300"
            }`}
        >
          <p className="text-xl font-bold text-[#14243B]">
            {DEPARTMENT_MEMBERS.length}
          </p>
          <p className="text-xs font-medium text-slate-500">All Members</p>
        </button>
        {DEPARTMENTS.map((dept) => {
          const count = DEPARTMENT_MEMBERS.filter(
            (m) => m.department === dept
          ).length;
          const active = departmentFilter === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartmentFilter(dept)}
              className={`rounded-2xl border bg-white/75 backdrop-blur-md p-3.5 text-left shadow-xs transition ${active
                ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
                : "border-slate-200 hover:border-slate-300"
                }`}
            >
              <p className="text-xl font-bold text-[#14243B]">{count}</p>
              <p className="truncate text-xs font-medium text-slate-500">
                {dept}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Department Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/75 backdrop-blur-md p-3 shadow-xs">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by full_name, email, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={accountStatus}
            onChange={(e) => {
              setAccountStatus(e.target.value as "" | "active" | "inactive");
              setPage(1);
            }}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#14243B] outline-none focus:border-[#CA8E1F]"
          >
            <option value="active">Status: Active</option>
            <option value="inactive">Status: Inactive</option>
            <option value="">Status: All</option>
          </select>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...DEPARTMENTS] as const).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${departmentFilter === dept
                  ? "bg-[#CA8E1F] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>
      </div>

      {usersQuery.isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white/75 p-4 text-center text-xs font-medium text-slate-500">
          Loading employees from server...
        </div>
      )}

      {usersQuery.isError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs font-medium text-amber-800">
          Could not reach live employees API (
          {usersQuery.error instanceof Error
            ? usersQuery.error.message
            : "Error"}
          ). Showing directory fallback.
        </div>
      )}

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredMembers.map((member) => {
          const isSelected = isDetailModalOpen && member.id === selectedMember?.id;
          return (
            <div
              key={member.id}
              onClick={() => handleSelectMember(member.id)}
              className={`cursor-pointer rounded-2xl border border-l-4 border-l-[#C5A065] bg-white/80 backdrop-blur-md p-4 shadow-xs transition ${isSelected
                ? "border-[#C5A065] ring-1 ring-[#C5A065]/30"
                : "border-slate-200 hover:border-slate-300"
                }`}
            >
              <div className="flex items-start justify-between">
                {member.avatarUrl ? (
                  <div className="h-13 w-13 shrink-0 overflow-hidden rounded-full border-2 border-[#D99B26]/70 bg-white shadow-xs">
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className={`h-full w-full object-cover object-top ${member.avatarUrl.includes("manju-shamdasani")
                        ? "scale-125"
                        : ""
                        }`}
                    />
                  </div>
                ) : (
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-xs font-bold text-white">
                    {getInitials(member.name)}
                  </div>
                )}
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Active
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-[#14243B]">
                {member.name}
              </h3>
              <p className="text-xs text-slate-500">{member.role}</p>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>📞 {member.phone}</p>
                <p className="truncate">✉️ {member.email}</p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="rounded-md bg-[#FAF7F0] border border-[#E8DFCE] px-2.5 py-1 text-[11px] font-semibold text-[#B47B14]">
                  {member.department}
                </span>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectMember(member.id, "Profile");
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                >
                  👁️ View
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectMember(member.id, "Cases");
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                >
                  ⚖️ Cases
                </button>
              </div>
            </div>
              );
          })}

              {filteredMembers.length === 0 && !usersQuery.isLoading && (
                <div className="col-span-full rounded-2xl border border-slate-200 bg-white/75 p-10 text-center text-sm text-slate-500">
                  No employees found.
                </div>
              )}
            </div>

        {
            usersQuery.data?.pagination && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/75 px-4 py-3 text-xs text-slate-600">
                <span>
                  Total: <strong>{usersQuery.data.pagination.total}</strong>{" "}
                  employees • Page{" "}
                  <strong>{usersQuery.data.pagination.page}</strong> of{" "}
                  <strong>
                    {Math.max(1, usersQuery.data.pagination.total_pages)}
                  </strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#14243B] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={
                      page >= (usersQuery.data.pagination.total_pages || 1)
                    }
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#14243B] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          }

          {/* Member Detail Modal Popup */ }
          {
            isDetailModalOpen && selectedMember && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
                onClick={() => setIsDetailModalOpen(false)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 border-t-4 border-t-[#C5A065] bg-[#FAF7F0]/95 backdrop-blur-2xl p-6 shadow-2xl animate-reveal"
                >
                  <button
                    type="button"
                    onClick={() => setIsDetailModalOpen(false)}
                    aria-label="Close member details"
                    className="absolute right-4 top-4 rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 transition hover:bg-white hover:text-[#14243B]"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-4 pr-8">
                    {selectedMember.avatarUrl ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#D99B26]/70 bg-white shadow-xs">
                        <img
                          src={selectedMember.avatarUrl}
                          alt={selectedMember.name}
                          className={`h-full w-full object-cover object-top ${selectedMember.avatarUrl.includes("manju-shamdasani")
                            ? "scale-125"
                            : ""
                            }`}
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-base font-bold text-white">
                        {getInitials(selectedMember.name)}
                      </div>
                    )}
                    <div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {selectedMember.department}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#14243B]">
                        {selectedMember.name}
                      </h3>
                      <p className="text-xs text-slate-500">{selectedMember.role}</p>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="mt-5 flex gap-5 border-b border-slate-200 text-xs font-semibold">
                    {(["Profile", "Cases", "Activity"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDrawerTab(t)}
                        className={`pb-2.5 border-b-2 transition ${drawerTab === t
                          ? "border-[#C5A065] text-[#14243B]"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                          }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {drawerTab === "Profile" && (
                    <div className="mt-4 space-y-3 text-xs">
                      <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-slate-700">
                        <p>📞 {selectedMember.phone}</p>
                        <p>✉️ {selectedMember.email}</p>
                        <p>🏢 {selectedMember.department}</p>
                        <p>⚖️ {selectedMember.specialization}</p>
                      </div>
                    </div>
                  )}

                  {drawerTab === "Cases" && (
                    <div className="mt-4 space-y-2">
                      {selectedMemberCases.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setIsDetailModalOpen(false);
                            setSelectedCase(c);
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-white/80 p-3 text-left transition hover:border-[#CA8E1F]"
                        >
                          <div className="text-xs font-bold text-[#14243B]">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {c.caseNumber} • {c.currentStatus}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {drawerTab === "Activity" && (
                    <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-xs text-slate-600">
                      Active in {selectedMember.department}. Assigned to ongoing
                      client matters and documentation.
                    </div>
                  )}
                </div>
              </div>
            )
          }
    </div>
      );
}
