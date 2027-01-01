"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Phone,
  GitBranch,
  ChevronRight,
  ChevronLeft,
  MapPin,
  CheckCircle2,
  Home,
  FileCheck2,
  Users,
  Megaphone,
  Gavel,
  ShieldCheck,
  FolderKanban,
  ArrowLeftRight,
  Calendar,
  ClipboardCheck,
  User,
  HeartHandshake,
  Settings,
  CalendarOff,
  UserCheck,
  ReceiptIndianRupee,
  Clock,
  Briefcase,
} from "lucide-react";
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
import { useMember } from "../context/MemberContext";
import { useAuthMe } from "../hooks/useAuthMe";
import { TEAM_DEFINITIONS } from "../data/memberDashboardData";
import AddClientCaseModal from "./AddClientCaseModal";
import CaseDetailModal from "./CaseDetailModal";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: DashboardIcon },
  { href: "/my-tasks", label: "My Tasks", icon: ClipboardCheck },
  { href: "/expenses", label: "Expenses", icon: ReceiptIndianRupee },
  { href: "/member-dashboard", label: "Member Dashboard", icon: UserCheck },
  { href: "/clients", label: "Clients", icon: ClientsIcon },
  { href: "/cases", label: "Cases", icon: CasesIcon },
  { href: "/hearings", label: "Hearings & Calendar", icon: CalendarIcon },
  { href: "/advocates", label: "Teams & Staff", icon: AdvocatesIcon },
  { href: "/attendance", label: "Attendance", icon: CalendarIcon },
  { href: "/approvals", label: "Approvals", icon: CheckCircle2 },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/documents", label: "Documents", icon: DocumentsIcon },
  { href: "/office-settings", label: "Setting", icon: Settings },
];

const ATTENDANCE_SIDEBAR_ITEMS: Array<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}> = [
  { label: "Attendance", icon: Calendar, href: "/attendance" },
  { label: "Leave Management", icon: Briefcase, href: "/leave-management" },
  { label: "Regularization", icon: ClipboardCheck, href: "/regularization" },
  { label: "Field Locations", icon: MapPin, href: "/field-locations" },
  { label: "Holidays & Shifts", icon: Clock, href: "/holidays-shifts" },
];

const ATTENDANCE_PATHS = ATTENDANCE_SIDEBAR_ITEMS.map((item) => item.href);

const SETTINGS_SIDEBAR_ITEMS: Array<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}> = [
  { label: "Office Settings", icon: Settings, href: "/office-settings" },
  { label: "Roles & Permissions", icon: ShieldCheck, href: "/roles-permissions" },
  { label: "Workflow", icon: GitBranch, href: "/workflow" },
  { label: "Acts & Sections", icon: ActsIcon, href: "/acts" },
];

const SETTINGS_PATHS = SETTINGS_SIDEBAR_ITEMS.map((item) => item.href);

const SERVICES_ITEMS: Array<{
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href?: string;
}> = [
    { label: "Calling", icon: Phone, href: "/calling" },
    { label: "Client Visits", icon: MapPin, href: "/visits" },
    { label: "Real Estate Documents", icon: Home, href: "/real-estate-documents" },
    { label: "Legal Agreement & Contracts", icon: FileCheck2, href: "/legal-agreements" },
    { label: "Personal & Family Documents", icon: HeartHandshake, href: "/personal-family-documents" },
    { label: "Society & Community Documents", icon: Users, href: "/society-documents" },
    { label: "Notice & Public Documents", icon: Megaphone, href: "/notice-public-documents" },
    { label: "Court & Legal Proceeding", icon: Gavel, href: "/court-legal-proceeding" },
    { label: "Financial & Security Documents", icon: ShieldCheck, href: "/financial-security-documents" },
    { label: "Other", icon: FolderKanban, href: "/other-documents" },
  ];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token && pathname !== "/login" && pathname !== "/signup") {
      router.replace("/login");
    }
  }, [pathname, router]);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [activeService, setActiveService] = useState(SERVICES_ITEMS[0].label);
  const [showNavbar, setShowNavbar] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setServicesOpen(false);
  }, [pathname]);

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
  const { currentEmployee } = useMember();
  const isAttendanceSection = ATTENDANCE_PATHS.some(
    (p) => pathname === p || pathname?.startsWith(`${p}/`)
  );
  const isSettingsSection = SETTINGS_PATHS.some(
    (p) => pathname === p || pathname?.startsWith(`${p}/`)
  );
  const sidebarItems = isAttendanceSection
    ? ATTENDANCE_SIDEBAR_ITEMS
    : isSettingsSection
      ? SETTINGS_SIDEBAR_ITEMS
      : SERVICES_ITEMS;
  const { adminUser, isLoading: authLoading } = useAuthMe();
  const displayUserName = authLoading
    ? "Loading..."
    : adminUser?.name || currentEmployee.name;
  const displayInitials = (adminUser?.name || currentEmployee.name)
    .replace(/^Adv\.\s+/i, "")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  const employeeNavLabels = [
    "Dashboard",
    "My Tasks",
    "Expenses",
    "Approvals",
    "Clients",
    "Cases",
    "Documents",
  ];
  const visibleNavItems = !currentEmployee.isAdmin
    ? NAV_ITEMS.filter((item) => employeeNavLabels.includes(item.label)).map(
      (item) =>
        item.label === "Dashboard"
          ? { ...item, href: `/employee/${currentEmployee.id}` }
          : item
    )
    : NAV_ITEMS.filter(
      (item) =>
        item.href !== "/member-dashboard" &&
        item.href !== "/my-tasks"
    );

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

  if (pathname === "/login" || pathname === "/signup") {
    return <>{children}</>;
  }

  return (
    <div className="relative flex min-h-screen flex-col bg-[#FAF7F0] text-[#1A2538]">
      {/* Viewport-sized Background (prevents over-zooming on tall mobile pages) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 app-responsive-bg"
      />
      {/* Mobile Middle-Left Services Arrow Handle */}
      {!servicesOpen && (
        <button
          type="button"
          onClick={() => setServicesOpen(true)}
          title="Open Services"
          aria-label="Open Services"
          className="sm:hidden fixed left-0 top-1/2 z-40 -translate-y-1/2 flex h-12 w-7 items-center justify-center rounded-r-2xl bg-gradient-to-b from-[#B47B14] to-[#D99B26] text-white shadow-lg transition hover:w-8 active:scale-95"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      )}

      {/* Mobile backdrop when Services drawer is open */}
      {servicesOpen && (
        <div
          aria-hidden="true"
          onClick={() => setServicesOpen(false)}
          className="sm:hidden fixed inset-0 z-30 bg-transparent"
        />
      )}

      {/* Left Sticky Services Sidebar */}
      <aside
        className={`fixed left-0 top-1/2 -translate-y-1/2 flex-col rounded-r-3xl bg-gradient-to-b from-[#B47B14] to-[#D99B26] text-white shadow-xl transition-all duration-300 ${
          isAttendanceSection ? "min-h-[380px] py-5" : "py-3.5"
        } ${servicesOpen
          ? "flex z-40 w-68 px-3"
          : "hidden sm:flex z-30 w-14 items-center px-1.5"
          }`}
      >
        {/* Mobile Middle Close Arrow Handle */}
        {servicesOpen && (
          <button
            type="button"
            onClick={() => setServicesOpen(false)}
            title="Close Services"
            aria-label="Close Services"
            className="sm:hidden absolute -right-7 top-1/2 -translate-y-1/2 flex h-12 w-7 items-center justify-center rounded-r-2xl bg-gradient-to-b from-[#B47B14] to-[#D99B26] text-white shadow-lg transition active:scale-95"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        )}
        {/* Top-left & bottom-left smooth outward-curving fillets */}
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="pointer-events-none absolute left-0 -top-8 h-8 w-8 text-[#B47B14]"
          fill="currentColor"
        >
          <path d="M0 0 Q0 32 32 32 L0 32 Z" />
        </svg>
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="pointer-events-none absolute left-0 -bottom-8 h-8 w-8 text-[#D99B26]"
          fill="currentColor"
        >
          <path d="M0 32 Q0 0 32 0 L0 0 Z" />
        </svg>
        <button
          type="button"
          onClick={() => setServicesOpen((prev) => !prev)}
          title={servicesOpen ? "Collapse Services" : "Expand Services"}
          className={`mb-2 flex h-8 items-center justify-center rounded-xl bg-white text-[#B47B14] shadow-sm transition hover:bg-[#FAF7F0] ${servicesOpen ? "w-full justify-between px-3" : "w-8"
            }`}
        >
          {servicesOpen && (
            <span className="text-xs font-bold tracking-wide uppercase">
              {isAttendanceSection
                ? "Attendance"
                : isSettingsSection
                  ? "Setting"
                  : "Services"}
            </span>
          )}
          {servicesOpen ? (
            <ChevronLeft className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" />
          )}
        </button>

        <div
          className={`flex w-full flex-col ${
            isAttendanceSection ? "flex-1 justify-evenly gap-3" : "gap-1"
          }`}
        >
          {sidebarItems.map((service) => {
            const Icon = service.icon;
            const isSelected = service.href
              ? pathname === service.href
              : activeService === service.label;
            const itemClassName = `group flex items-center rounded-xl py-2 text-left text-xs font-semibold transition-all duration-200 ${
              servicesOpen
                ? "w-full gap-2.5 px-3"
                : "ml-1.5 w-9 justify-start px-2.5 hover:w-max hover:bg-gradient-to-r hover:from-[#B47B14] hover:to-[#D99B26] hover:px-3 hover:shadow-lg"
            } ${
              isSelected
                ? "bg-white/25 text-white shadow-xs"
                : "text-white/85 hover:bg-white/15 hover:text-white"
            }`;

            const labelNode = servicesOpen ? (
              <span className="truncate">{service.label}</span>
            ) : (
              <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-[200px] group-hover:opacity-100">
                {service.label}
              </span>
            );

            if (service.href) {
              return (
                <Link
                  key={service.label}
                  href={service.href}
                  onClick={() => {
                    setActiveService(service.label);
                    setServicesOpen(false);
                  }}
                  title={service.label}
                  className={itemClassName}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {labelNode}
                </Link>
              );
            }

            return (
              <button
                key={service.label}
                type="button"
                onClick={() => {
                  setActiveService(service.label);
                  setServicesOpen(false);
                }}
                title={service.label}
                className={itemClassName}
              >
                <Icon className="h-5.5 w-5.5 shrink-0" />
                {labelNode}
              </button>
            );
          })}
        </div>
      </aside>
      {/* Main Content */}
      <div className="relative z-10 flex flex-1 flex-col min-w-0">
        <header
          className={`sticky top-0 z-20 flex items-center justify-between gap-3 bg-transparent px-4 sm:px-6 py-3 transition-transform duration-300 ${showNavbar ? "translate-y-0" : "-translate-y-full"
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
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : item.href === "/attendance"
                  ? isAttendanceSection
                  : item.href === "/office-settings"
                  ? isSettingsSection
                  : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  className={`group flex items-center rounded-xl px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${isActive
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
            <Link
              href="/profile"
              title={`${displayUserName} — My Profile`}
              className={`hidden sm:flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 bg-[#14243B] text-xs font-bold text-[#D99B26] transition ${pathname === "/profile"
                ? "border-[#D99B26] ring-2 ring-[#D99B26]/40"
                : "border-[#D99B26]/70 hover:border-[#B47B14]"
                }`}
            >
              {adminUser?.profile_image ? (
                <img
                  src={adminUser.profile_image}
                  alt={displayUserName}
                  className="h-full w-full object-cover object-top"
                />
              ) : currentEmployee.isAdmin && !adminUser ? (
                <img
                  src="/images/adv-1.jpg"
                  alt={displayUserName}
                  className="h-full w-full object-cover object-top"
                />
              ) : (
                <span>{displayInitials}</span>
              )}
            </Link>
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
                  {visibleNavItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive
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
                <Link
                  href="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2.5 transition hover:bg-white/10"
                >
                  <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-[#D99B26]/80">
                    <img
                      src="/images/adv-1.jpg"
                      alt="Adv. Rajesh Kumar"
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      Rajesh Kumar
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      Managing Partner
                    </p>
                  </div>
                </Link>
              </div>
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-6 sm:pl-18 space-y-6">
          {children}
        </main>

        {/* Mobile Bottom Navigation Bar */}
        <nav
          aria-label="Mobile Navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#E8DFCE] bg-white/95 backdrop-blur-xl shadow-[0_-6px_24px_rgba(20,36,59,0.08)]"
        >
          <div className="relative grid grid-cols-5 items-center px-2 py-2">
            {/* Left 1: Home */}
            <Link
              href="/"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${pathname === "/"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
                }`}
            >
              <Home className="h-5 w-5" />
              <span>Home</span>
            </Link>

            {/* Left 2: Clients */}
            <Link
              href="/clients"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${pathname === "/clients"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
                }`}
            >
              <Users className="h-5 w-5" />
              <span>Clients</span>
            </Link>

            {/* Center Floating Button: Calendar */}
            <div className="flex justify-center">
              <Link
                href="/hearings"
                aria-label="Calendar"
                className={`-mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-white shadow-lg ring-4 ring-[#FAF7F0] transition active:scale-95 ${pathname === "/hearings" ? "ring-[#D99B26]/40" : ""
                  }`}
              >
                <Calendar className="h-6 w-6" />
              </Link>
            </div>

            {/* Right 1: Attendance */}
            <Link
              href="/attendance"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${pathname === "/attendance"
                ? "text-[#B47B14]"
                : "text-slate-500 hover:text-[#14243B]"
                }`}
            >
              <ClipboardCheck className="h-5 w-5" />
              <span>Attendance</span>
            </Link>

            {/* Right 2: Profile */}
            <Link
              href="/profile"
              className={`flex flex-col items-center justify-center gap-0.5 py-1 text-[10px] font-semibold transition ${pathname === "/profile"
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
