"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ActsIcon,
  AdvocatesIcon,
  BellIcon,
  CalendarIcon,
  CasesIcon,
  ClientsIcon,
  CloseIcon,
  DashboardIcon,
  DocumentsIcon,
  MenuIcon,
  PlusIcon,
  ScalesIcon,
  SearchIcon,
} from "./Icons";
import { useCRM } from "../context/CRMContext";
import AddClientCaseModal from "./AddClientCaseModal";
import CaseDetailModal from "./CaseDetailModal";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: DashboardIcon },
  { href: "/clients", label: "Clients", icon: ClientsIcon },
  { href: "/cases", label: "Cases", icon: CasesIcon },
  { href: "/hearings", label: "Hearings & Calendar", icon: CalendarIcon },
  { href: "/advocates", label: "Advocates & Staff", icon: AdvocatesIcon },
  { href: "/attendance", label: "Attendance", icon: CalendarIcon },
  { href: "/documents", label: "Documents", icon: DocumentsIcon },
  { href: "/acts", label: "Acts & Sections", icon: ActsIcon },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (currentY > lastScrollY.current && currentY > 60) {
        setShowNavbar(false);
      } else if (currentY < lastScrollY.current) {
        setShowNavbar(true);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  const {
    advocates,
    acts,
    searchQuery,
    setSearchQuery,
    isAddModalOpen,
    setIsAddModalOpen,
    selectedCase,
    setSelectedCase,
    addCase,
    updateCase,
  } = useCRM();

  return (
    <div
      className="flex min-h-screen flex-col bg-[#FAF7F0] bg-cover bg-fixed text-[#1A2538]"
      style={{
        backgroundImage: "url('/images/app-bg.jpg')",
        backgroundPosition: "center 10%",
      }}
    >
      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header
          className={`sticky top-0 z-20 flex items-center justify-between gap-3 bg-transparent px-4 sm:px-6 py-3 transition-transform duration-300 ${
            showNavbar ? "translate-y-0" : "-translate-y-full"
          }`}
        >
          {/* Left: Mobile Menu + Brand + Search */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
              aria-label="Open menu"
            >
              <MenuIcon className="w-5 h-5" />
            </button>

            <Link href="/" className="hidden sm:flex items-center gap-2.5 shrink-0">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FAF7F0] border border-[#D99B26]/40 text-[#B47B14]">
                <ScalesIcon className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold tracking-tight text-[#1A2538]">
                LegalDesk
              </span>
            </Link>
          </div>

          {/* Center: Icon-only Nav Pills (Expand label on hover) */}
          <nav className="hidden md:flex items-center gap-1 rounded-2xl border border-[#E8DFCE]/60 bg-transparent p-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`group flex items-center rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-[#B47B14] to-[#D99B26] text-white shadow-xs"
                      : "text-slate-600 hover:bg-white hover:text-[#1A2538]"
                  }`}
                >
                  <Icon className="w-5.5 h-5.5 shrink-0" />
                  <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-1.5 group-hover:max-w-[140px] group-hover:opacity-100">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              className="relative rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              title="Notifications"
            >
              <BellIcon className="w-5 h-5" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500" />
            </button>
            <div className="hidden sm:flex h-9 w-9 items-center justify-center rounded-full bg-[#14243B] text-xs font-bold text-white">
              RK
            </div>
          </div>
        </header>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="relative z-10 flex w-72 max-w-[80vw] flex-col justify-between bg-[#14243B] text-white shadow-2xl">
              <div>
                <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3"
                  >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#CB8F1F]/20 text-[#CB8F1F]">
                      <ScalesIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold text-white">
                        LegalDesk
                      </h1>
                      <p className="text-[11px] text-slate-400">Advocate CRM</p>
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                    aria-label="Close menu"
                  >
                    <CloseIcon className="w-5 h-5" />
                  </button>
                </div>

                <nav className="mt-4 space-y-1 px-3">
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-gradient-to-r from-[#9E835C] to-[#B89B72] text-white shadow-sm"
                            : "text-slate-300 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <Icon className="w-5 h-5 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>
              </div>

              <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#B89B72] text-xs font-bold text-[#14243B]">
                    RK
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      Rajesh Kumar
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      Managing Partner
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 space-y-6">{children}</main>
      </div>

      <AddClientCaseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        advocates={advocates}
        acts={acts}
        onSave={addCase}
      />

      <CaseDetailModal
        caseItem={selectedCase}
        advocates={advocates}
        onClose={() => setSelectedCase(null)}
        onUpdateCase={updateCase}
      />
    </div>
  );
}
