"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, Users } from "lucide-react";
import { useMember } from "../context/MemberContext";
import { TEAM_DEFINITIONS } from "../data/memberDashboardData";
import { ScalesIcon } from "../components/Icons";

export default function LoginPage() {
  const router = useRouter();
  const { employees, setCurrentEmployeeId } = useMember();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const matched = employees.find(
      (emp) => emp.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!matched) {
      setError("No employee account found with that email address.");
      return;
    }
    setError(null);
    setCurrentEmployeeId(matched.id);
    router.push(matched.isAdmin ? "/" : `/employee/${matched.id}`);
  };

  const handleQuickLogin = (employeeId: string) => {
    const matched = employees.find((e) => e.id === employeeId);
    setCurrentEmployeeId(employeeId);
    router.push(matched?.isAdmin ? "/" : `/employee/${employeeId}`);
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] px-4 py-10 text-[#1A2538] flex items-center justify-center">
      <div className="w-full max-w-4xl grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Standard Employee Login Form */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/80 backdrop-blur-2xl p-6 sm:p-8 shadow-sm lg:col-span-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF7F0] border border-[#D99B26]/40 text-[#B47B14]">
                <ScalesIcon className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight text-[#14243B]">
                  LegalDesk
                </h1>
                <p className="text-[11px] text-slate-500">
                  Employee &amp; Admin Portal
                </p>
              </div>
            </div>

            <h2 className="mt-6 text-2xl font-bold text-[#14243B]">Sign In</h2>
            <p className="mt-1 text-xs text-slate-500">
              Sign in with your firm email to open your personalized dashboard.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4 text-xs">
              <div>
                <label className="mb-1.5 block font-semibold text-slate-700">
                  Work Email
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-[#CA8E1F]">
                  <Mail className="h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tamanna.rohra@legaldesk.in"
                    className="w-full bg-transparent text-slate-800 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-semibold text-slate-700">
                  Password
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 focus-within:border-[#CA8E1F]">
                  <Lock className="h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-transparent text-slate-800 outline-none"
                  />
                </div>
              </div>

              {error && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#CA8E1F] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#B47B14]"
              >
                Sign In to Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>

          <p className="mt-6 text-[11px] text-slate-400">
            Role-based permissions &amp; team modules are automatically applied
            on sign-in.
          </p>
        </div>

        {/* Right: One-Click Employee Account Selector */}
        <div className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-6 sm:p-8 shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#CA8E1F]" />
              <h3 className="text-sm font-bold text-[#14243B]">
                Quick Employee Login
              </h3>
            </div>
            <span className="text-[11px] text-slate-500">
              Click any member to view their own dashboard
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {employees.map((emp) => (
              <button
                key={emp.id}
                type="button"
                onClick={() => handleQuickLogin(emp.id)}
                className="group flex items-start gap-3 rounded-xl border border-slate-200/80 bg-white/85 p-3.5 text-left transition hover:-translate-y-0.5 hover:border-[#CA8E1F] hover:shadow-sm"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold ${emp.isAdmin
                    ? "bg-[#14243B] text-[#D99B26]"
                    : "bg-[#FAF7F0] border border-[#D99B26]/50 text-[#B47B14]"
                    }`}
                >
                  {emp.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="truncate text-xs font-bold text-[#14243B] group-hover:text-[#B47B14]">
                      {emp.name}
                    </span>
                    {emp.isAdmin && (
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#14243B]" />
                    )}
                  </div>
                  <div className="truncate text-[11px] text-slate-500">
                    {emp.designation}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[#B47B14]">
                    {emp.isAdmin ? "/" : `/employee/${emp.id}`}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {emp.teams.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                      >
                        {TEAM_DEFINITIONS[t].shortName}
                      </span>
                    ))}
                    {emp.teams.length > 2 && (
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        +{emp.teams.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
