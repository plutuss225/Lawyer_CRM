"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bell,
  Calendar,
  ChevronDown,
  Layers,
  LogOut,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useMember } from "../../context/MemberContext";
import {
  TEAM_DEFINITIONS,
  TEAM_ORDER,
} from "../../data/memberDashboardData";
import { TeamId } from "../../types/memberDashboard";

export default function MemberHeader() {
  const {
    employees,
    currentEmployee,
    setCurrentEmployeeId,
    activeTeam,
    setActiveTeam,
    monitoredEmployeeId,
    setMonitoredEmployeeId,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useMember();

  const [notifOpen, setNotifOpen] = useState(false);

  const teamMeta = TEAM_DEFINITIONS[activeTeam];
  const availableTeams: TeamId[] = currentEmployee.isAdmin
    ? TEAM_ORDER
    : currentEmployee.teams;

  const myNotifications = notifications.filter((n) =>
    currentEmployee.isAdmin ? true : n.employeeId === currentEmployee.id
  );
  const unreadCount = myNotifications.filter((n) => !n.read).length;

  const currentDateLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="animate-reveal relative -mt-2 rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl px-5 py-5 sm:px-7 shadow-xs">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Welcome, Team & Designation */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F0] border border-[#D99B26]/40 px-3 py-1 text-xs font-semibold text-[#B47B14]">
              <Layers className="h-3.5 w-3.5" />
              {teamMeta.name}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/80 px-3 py-1 text-xs font-medium text-slate-600">
              <Calendar className="h-3.5 w-3.5 text-[#CA8E1F]" />
              {currentDateLabel}
            </span>
            {currentEmployee.isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#14243B] px-2.5 py-1 text-[11px] font-semibold text-white">
                <ShieldCheck className="h-3 w-3 text-[#D99B26]" />
                Admin Monitor Mode
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#14243B]">
            Welcome back, {currentEmployee.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600">
            <span className="font-semibold text-[#14243B]">
              {currentEmployee.designation}
            </span>{" "}
            • {teamMeta.description}
          </p>
        </div>

        {/* Right: Team Switcher, Employee Switcher & Notifications */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Team Switcher (for multi-team members or Admin) */}
          {availableTeams.length > 1 && (
            <div className="relative">
              <label className="sr-only" htmlFor="team-switcher">
                Switch Team
              </label>
              <select
                id="team-switcher"
                value={activeTeam}
                onChange={(e) => setActiveTeam(e.target.value as TeamId)}
                className="appearance-none rounded-full border border-[#D99B26]/50 bg-[#FAF7F0] py-2 pr-8 pl-3.5 text-xs font-semibold text-[#14243B] shadow-2xs outline-none transition hover:border-[#CA8E1F]"
              >
                {availableTeams.map((tId) => (
                  <option key={tId} value={tId}>
                    Team: {TEAM_DEFINITIONS[tId].name}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#B47B14]" />
            </div>
          )}

          {/* Logged-in Employee Switcher (Admin only) or Sign Out link */}
          {currentEmployee.isAdmin ? (
            <div className="relative">
              <label className="sr-only" htmlFor="employee-switcher">
                Logged-in Member
              </label>
              <select
                id="employee-switcher"
                value={currentEmployee.id}
                onChange={(e) => setCurrentEmployeeId(e.target.value)}
                className="appearance-none rounded-full border border-slate-200 bg-white/85 py-2 pr-8 pl-3.5 text-xs font-semibold text-[#14243B] shadow-2xs outline-none transition hover:border-slate-300"
              >
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    User: {emp.name}
                  </option>
                ))}
              </select>
              <UserCheck className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/85 px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-2xs transition hover:border-[#CA8E1F]"
            >
              <LogOut className="h-3.5 w-3.5 text-[#B47B14]" />
              Switch User
            </Link>
          )}

          {/* Admin Filter by Member */}
          {currentEmployee.isAdmin && (
            <div className="relative">
              <select
                value={monitoredEmployeeId}
                onChange={(e) => setMonitoredEmployeeId(e.target.value)}
                aria-label="Filter monitored member"
                className="appearance-none rounded-full border border-slate-200 bg-white/85 py-2 pr-8 pl-3.5 text-xs font-semibold text-[#14243B] shadow-2xs outline-none"
              >
                <option value="all">Monitor: All Members</option>
                {employees
                  .filter((e) => !e.isAdmin)
                  .map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      Monitor: {emp.name}
                    </option>
                  ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
          )}

          {/* Notifications Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/85 text-[#14243B] shadow-2xs transition hover:border-[#D99B26]/60"
              title="Member Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 z-30 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-bold text-[#14243B]">
                    Notifications ({unreadCount} unread)
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-semibold text-[#CA8E1F] hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {myNotifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className={`w-full rounded-xl border p-2.5 text-left text-xs transition ${
                        n.read
                          ? "border-slate-100 bg-slate-50/50 text-slate-500"
                          : "border-amber-200 bg-amber-50/60 text-[#14243B]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold">{n.title}</span>
                        <span className="text-[10px] text-slate-400">
                          {n.time}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px]">{n.message}</p>
                    </button>
                  ))}
                  {myNotifications.length === 0 && (
                    <p className="py-4 text-center text-xs text-slate-400">
                      No notifications yet.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
