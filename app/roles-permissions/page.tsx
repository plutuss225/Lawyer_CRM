"use client";

import React, { useState } from "react";
import { ShieldCheck, Plus, Check, UserCheck } from "lucide-react";

interface PermissionModule {
  module: string;
  permissions: string[];
}

const PERMISSION_MODULES: PermissionModule[] = [
  {
    module: "Billing",
    permissions: ["view", "create", "edit", "approve", "move next"],
  },
  {
    module: "Quotation",
    permissions: ["view", "create", "edit", "approve", "move next"],
  },
  {
    module: "Draft Preparation",
    permissions: ["view", "create", "upload", "edit", "submit", "move next"],
  },
  {
    module: "Approval",
    permissions: ["view", "approve", "reject", "move next"],
  },
  {
    module: "In Review",
    permissions: ["view", "edit", "approve", "reject", "move next"],
  },
  {
    module: "Completed",
    permissions: ["view", "download", "export"],
  },
  {
    module: "Hold",
    permissions: ["view", "put on hold", "resume"],
  },
  {
    module: "Hold by Client",
    permissions: ["view", "mark hold by client", "resume"],
  },
];

const DEPARTMENTS = [
  "Conveyancing Team",
  "Registration Team",
  "Court Team",
  "Intern",
  "Account / Admin",
];

interface SavedRole {
  id: string;
  name: string;
  department: string;
  count: number;
}

const EMPLOYEES = [
  "Tamanna Rohra",
  "Manju Shamdasani",
  "Payal Nagrani",
  "Prashant Gosavi",
  "Vaibhav Wable",
  "Shilpa Khedkar",
  "Rohan Deshmukh",
  "Sneha Kulkarni",
];

export default function RolesPermissionsPage() {
  const [pageTab, setPageTab] = useState<"create" | "assign">("create");
  const [roleName, setRoleName] = useState("");
  const [department, setDepartment] = useState("");
  const [selectedPerms, setSelectedPerms] = useState<Record<string, string[]>>({
    Billing: ["view", "create"],
    "Draft Preparation": ["view", "edit", "submit"],
  });
  const [savedRoles, setSavedRoles] = useState<SavedRole[]>([
    { id: "r-1", name: "Senior Conveyancing Executive", department: "Conveyancing Team", count: 14 },
    { id: "r-2", name: "Court Clerk", department: "Court Team", count: 9 },
  ]);
  const [selectedEmployee, setSelectedEmployee] = useState(EMPLOYEES[0]);
  const [selectedRoleToAssign, setSelectedRoleToAssign] = useState(
    "Senior Conveyancing Executive"
  );
  const [assignments, setAssignments] = useState<
    Array<{ id: string; employee: string; role: string }>
  >([
    { id: "a-1", employee: "Tamanna Rohra", role: "Senior Conveyancing Executive" },
    { id: "a-2", employee: "Vaibhav Wable", role: "Court Clerk" },
  ]);

  const handleAssignRole = (e: React.FormEvent) => {
    e.preventDefault();
    setAssignments((prev) => [
      {
        id: `a-${Date.now()}`,
        employee: selectedEmployee,
        role: selectedRoleToAssign,
      },
      ...prev.filter((a) => a.employee !== selectedEmployee),
    ]);
  };

  const togglePerm = (moduleName: string, perm: string) => {
    setSelectedPerms((prev) => {
      const current = prev[moduleName] ?? [];
      const exists = current.includes(perm);
      return {
        ...prev,
        [moduleName]: exists
          ? current.filter((p) => p !== perm)
          : [...current, perm],
      };
    });
  };

  const handleCreateRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) return;
    const total = Object.values(selectedPerms).reduce(
      (sum, arr) => sum + arr.length,
      0
    );
    setSavedRoles((prev) => [
      {
        id: `r-${Date.now()}`,
        name: roleName.trim(),
        department: department || "All Departments",
        count: total,
      },
      ...prev,
    ]);
    setRoleName("");
    setDepartment("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#14243B]">
            Roles &amp; Permissions
          </h1>
          <p className="text-xs text-slate-500">
            Define roles, assign departments, and configure fine-grained stage
            &amp; module permissions
          </p>
        </div>
      </div>

      {pageTab === "assign" ? (
        <div className="space-y-5">
          <form
            onSubmit={handleAssignRole}
            className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-6 shadow-xs space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Assign Role to Employee
                </h2>
                <p className="text-xs text-slate-500">
                  Select an employee and assign a configured role.
                </p>
              </div>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1">
                <button
                  type="button"
                  onClick={() => setPageTab("create")}
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#14243B] transition"
                >
                  Create Role
                </button>
                <button
                  type="button"
                  onClick={() => setPageTab("assign")}
                  className="rounded-lg px-4 py-1.5 text-xs font-semibold bg-[#CA8E1F] text-white shadow-2xs transition"
                >
                  Assign Role
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Employee
                </label>
                <select
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp} value={emp}>
                      {emp}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
                  Role
                </label>
                <select
                  value={selectedRoleToAssign}
                  onChange={(e) => setSelectedRoleToAssign(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
                >
                  {savedRoles.map((r) => (
                    <option key={r.id} value={r.name}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
              >
                <UserCheck className="h-4 w-4" />
                Assign Role
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-5 shadow-xs">
            <h3 className="mb-3 text-sm font-bold text-[#14243B]">
              Assigned Employee Roles ({assignments.length})
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {assignments.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div>
                    <div className="text-xs font-bold text-[#14243B]">
                      {a.employee}
                    </div>
                    <div className="text-[11px] font-medium text-[#B47B14]">
                      {a.role}
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                    Assigned
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>

      {/* Create Role Card */}
      <form
        onSubmit={handleCreateRole}
        className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-6 shadow-xs space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#14243B]">Create Role</h2>
            <p className="text-xs text-slate-500">
              Define a new role and configure fine-grained permissions.
            </p>
          </div>
          <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1">
            <button
              type="button"
              onClick={() => setPageTab("create")}
              className="rounded-lg px-4 py-1.5 text-xs font-semibold bg-[#CA8E1F] text-white shadow-2xs transition"
            >
              Create Role
            </button>
            <button
              type="button"
              onClick={() => setPageTab("assign")}
              className="rounded-lg px-4 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#14243B] transition"
            >
              Assign Role
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
              Role Name
            </label>
            <input
              type="text"
              required
              value={roleName}
              onChange={(e) => setRoleName(e.target.value)}
              placeholder="e.g. Conveyancing Lead"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#14243B]">
              Assign to Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#CA8E1F]"
            >
              <option value="">Select a department (optional)</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Permission Structure */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/60 p-5 space-y-4">
          <h3 className="text-sm font-bold text-[#14243B]">
            Permission Structure
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {PERMISSION_MODULES.map((mod) => {
              const activeList = selectedPerms[mod.module] ?? [];
              return (
                <div
                  key={mod.module}
                  className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-sm font-bold text-[#B47B14]">
                      {mod.module}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {activeList.length}/{mod.permissions.length}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {mod.permissions.map((perm) => {
                      const isSelected = activeList.includes(perm);
                      return (
                        <button
                          key={perm}
                          type="button"
                          onClick={() => togglePerm(mod.module, perm)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                            isSelected
                              ? "bg-[#CA8E1F] text-white shadow-2xs"
                              : "bg-slate-100 text-slate-700 hover:bg-slate-200/80"
                          }`}
                        >
                          {isSelected && <Check className="h-3 w-3" />}
                          {perm}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#CA8E1F] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
          >
            <Plus className="h-4 w-4" />
            Create Role
          </button>
        </div>
      </form>

      {/* Existing Roles */}
      <div className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-5 shadow-xs">
        <h3 className="mb-3 text-sm font-bold text-[#14243B]">
          Configured Roles ({savedRoles.length})
        </h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {savedRoles.map((r) => (
            <div
              key={r.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-3.5"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF7F0] text-[#B47B14]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-[#14243B]">
                    {r.name}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {r.department}
                  </div>
                </div>
              </div>
              <span className="rounded-full bg-[#CA8E1F]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B47B14]">
                {r.count} perms
              </span>
            </div>
          ))}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
