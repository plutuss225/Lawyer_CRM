"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  ClipboardCheck,
  Clock,
  CalendarOff,
  User,
  Menu,
  X,
  Scale,
  FileEdit,
  Bell,
} from "lucide-react";

const DESKTOP_TABS = [
  { href: "/employee/dashboard", label: "Dashboard", icon: Home },
  { href: "/employee", label: "Login / Logout", icon: Clock },
  { href: "/employee/attendance", label: "Attendance History", icon: ClipboardCheck },
  { href: "/employee/regularization", label: "Regularization", icon: FileEdit },
  { href: "/employee/leaves", label: "Leaves", icon: CalendarOff },
  { href: "/profile", label: "Profile", icon: User },
];

const PAGE_TITLES: Record<string, string> = {
  "/employee/dashboard": "Dashboard",
  "/employee": "Attendance Check",
  "/employee/attendance": "My Attendance Calendar",
  "/employee/regularization": "My Regularizations",
  "/employee/leaves": "Apply for Leaves",
  "/employee/history": "Attendance Details",
};

export default function EmployeeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const pageTitle = PAGE_TITLES[pathname] ?? "Employee Portal";

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl flex-col pb-24 md:pb-6">
      {/* Employee App Header (Menu Button + Title + Desktop Nav Pills) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8DFCE] bg-white/80 px-4 py-3 shadow-xs backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open Employee Menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#14243B] transition hover:border-[#B47B14] hover:text-[#B47B14]"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#B47B14]">
              LegalDesk Staff
            </span>
            <h2 className="text-base font-bold text-[#14243B]">
              {pageTitle}
            </h2>
          </div>
        </div>

        {/* Desktop Nav Pills */}
        <nav
          aria-label="Employee Desktop Navigation"
          className="hidden md:flex items-center gap-1.5"
        >
          {DESKTOP_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              pathname === tab.href ||
              (tab.href === "/employee/dashboard" && pathname === "/employee");
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  isActive
                    ? "bg-gradient-to-r from-[#B47B14] to-[#D99B26] text-white shadow-xs"
                    : "text-slate-600 hover:bg-amber-50/70 hover:text-[#14243B]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            title="Notifications"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-[#B47B14] hover:text-[#14243B]"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[#E8DFCE] bg-white/95 p-3 shadow-xl backdrop-blur-xl">
              <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-xs font-bold text-[#14243B]">
                  Notifications
                </span>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] font-semibold text-slate-400 hover:text-[#14243B]"
                >
                  Close
                </button>
              </div>
              <div className="space-y-2 text-xs">
                <div className="rounded-xl bg-[#FAF7F0] border border-[#E8DFCE] p-2.5">
                  <p className="font-semibold text-[#14243B]">
                    Sick Leave Approved
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Your leave for 1/7/2026 – 4/7/2026 was approved.
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 border border-slate-100 p-2.5">
                  <p className="font-semibold text-[#14243B]">
                    Shift Reminder
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Assigned shift: 10:00 AM – 07:00 PM today.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Page Body */}
      <div className="flex-1 space-y-5">{children}</div>

      {/* Employee Slide-Out Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-transparent backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between bg-[#14243B] text-white shadow-2xl">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D99B26]/20 text-[#D99B26]">
                    <Scale className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      LegalDesk
                    </h3>
                    <p className="text-[11px] text-slate-400">
                      Employee Portal
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close Employee Menu"
                  className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav className="mt-4 space-y-1 px-3">
                {DESKTOP_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive =
                    pathname === tab.href ||
                    (tab.href === "/employee/dashboard" &&
                      pathname === "/employee");
                  return (
                    <Link
                      key={tab.href}
                      href={tab.href}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                        isActive
                          ? "bg-gradient-to-r from-[#B47B14] to-[#D99B26] text-white shadow-xs"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{tab.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="border-t border-white/10 p-4 space-y-2.5">
              <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
                <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D99B26]/80">
                  <img
                    src="/images/adv-2.jpg"
                    alt="Adv. Sneha Patil"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">
                    Adv. Sneha Patil
                  </p>
                  <p className="truncate text-xs text-slate-400">Associate</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile-Only Employee Bottom Navigation */}
      <nav
        aria-label="Employee Bottom Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-[#E8DFCE] bg-white/95 backdrop-blur-xl shadow-[0_-6px_24px_rgba(20,36,59,0.08)]"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-center px-2 py-2">
          {/* 1. Home */}
          <Link
            href="/employee/dashboard"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${
              pathname === "/employee/dashboard"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </Link>

          {/* 2. Attendance */}
          <Link
            href="/employee/attendance"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${
              pathname === "/employee/attendance"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            <ClipboardCheck className="h-5 w-5" />
            <span>Attendance</span>
          </Link>

          {/* 3. Check Attendance (Central Button -> /employee Wi-Fi Login/Logout) */}
          <div className="flex flex-col items-center">
            <Link
              href="/employee"
              aria-label="Check Attendance"
              className="-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-white shadow-lg ring-4 ring-[#FAF7F0] transition active:scale-95"
            >
              <Clock className="h-6 w-6" />
            </Link>
            <span className="mt-0.5 text-[9px] font-bold text-[#B47B14]">
              Check In
            </span>
          </div>

          {/* 4. Leaves */}
          <Link
            href="/employee/leaves"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${
              pathname === "/employee/leaves"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            <CalendarOff className="h-5 w-5" />
            <span>Leaves</span>
          </Link>

          {/* 5. Profile (Reuses existing CRM Profile page) */}
          <Link
            href="/profile"
            className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${
              pathname === "/profile"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
            }`}
          >
            <User className="h-5 w-5" />
            <span>Profile</span>
          </Link>
        </div>
      </nav>
    </div>
  );
}
