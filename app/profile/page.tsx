"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMember } from "../context/MemberContext";
import { useAuthMe } from "../hooks/useAuthMe";
import { AuthUser, logoutAndRedirect } from "../lib/api";
import { TEAM_DEFINITIONS } from "../data/memberDashboardData";
import { EmployeeProfile } from "../types/memberDashboard";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Scale,
  ShieldCheck,
  Bell,
  Camera,
  CheckCircle2,
  Briefcase,
  Award,
  KeyRound,
  Save,
  Building2,
  Loader2,
  AlertCircle,
  LogOut,
} from "lucide-react";

type ProfileTab = "details" | "security" | "notifications";

export default function ProfilePage() {
  const { currentEmployee } = useMember();
  const { adminUser, isLoading, isError, error } = useAuthMe();

  return (
    <ProfileContent
      key={`${currentEmployee.id}-${adminUser?.id ?? "guest"}`}
      employee={currentEmployee}
      adminUser={adminUser}
      authLoading={isLoading}
      authError={isError ? error?.message || "Failed to load profile" : null}
    />
  );
}

function ProfileContent({
  employee,
  adminUser,
  authLoading,
  authError,
}: {
  employee: EmployeeProfile;
  adminUser: AuthUser | null;
  authLoading: boolean;
  authError: string | null;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ProfileTab>("details");
  const [customAvatarUrl, setCustomAvatarUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const teamNames = employee.teams.map((t) => TEAM_DEFINITIONS[t].name);

  const [profile, setProfile] = useState(() =>
    adminUser
      ? {
          fullName: adminUser.name,
          designation: adminUser.role || "Admin",
          barCouncilNo: adminUser.organization_id
            ? `ORG-${adminUser.organization_id}`
            : "MAH/4582/2014",
          email: adminUser.email,
          phone: adminUser.phone || "+91 98230 00101",
          chamberAddress:
            "Suite 402, Nyay Chambers, Shivajinagar, Pune - 411005",
          courts: "Bombay High Court, District & Sessions Court Pune",
          experience: "LegalDesk Practice",
          bio: `${adminUser.role || "Admin"} account for LegalDesk CRM.`,
        }
      : employee.isAdmin
      ? {
          fullName: "Adv. Rajesh Kumar",
          designation: "Managing Partner",
          barCouncilNo: "MAH/4582/2014",
          email: "rajesh.kumar@legaldesk.in",
          phone: "+91 98230 00101",
          chamberAddress:
            "Suite 402, Nyay Chambers, Shivajinagar, Pune - 411005",
          courts: "Bombay High Court, District & Sessions Court Pune",
          experience: "12+ Years",
          bio: "Managing Partner specializing in Civil Litigation, Property & Real Estate Laws, Revenue Matters, and Corporate Advisory across Maharashtra.",
        }
      : {
          fullName: employee.name,
          designation: employee.designation,
          barCouncilNo: `LD/${employee.id.toUpperCase()}`,
          email: employee.email,
          phone: "+91 98230 11220",
          chamberAddress:
            "Suite 402, Nyay Chambers, Shivajinagar, Pune - 411005",
          courts: teamNames.join(", "),
          experience: "LegalDesk Team Member",
          bio: `${employee.designation} in ${teamNames.join(" & ")} at LegalDesk.`,
        }
  );

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true);

  const [notifications, setNotifications] = useState({
    hearingReminders: true,
    approvalAlerts: true,
    callingFollowUps: true,
    dailyDigest: false,
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomAvatarUrl(url);
    showToast("Profile photo updated.");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Profile details saved successfully.");
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passwords.current || !passwords.next) {
      showToast("Please enter current and new password.");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      showToast("New passwords do not match.");
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    showToast("Password updated successfully.");
  };

  return (
    <div className="space-y-5 animate-reveal">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-3 text-sm font-medium text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Auth Me Loading / Error State */}
      {authLoading && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-[#E6DFCE] bg-white/85 px-4 py-3 text-sm font-medium text-[#14243B] shadow-xs">
          <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
          <span>Fetching logged-in admin profile...</span>
        </div>
      )}

      {authError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{authError}</span>
          </div>
          <Link
            href="/login"
            className="rounded-xl bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100/90 border border-[#D99B26]/30 text-[#B47B14] shadow-xs">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[#14243B]">My Profile</h1>
            <p className="text-sm text-slate-500">
              Manage your advocate profile, chamber credentials, and preferences
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#14243B] shadow-xs transition hover:border-[#B47B14] hover:bg-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>
          <button
            type="button"
            onClick={logoutAndRedirect}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 shadow-xs transition hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </div>

      {/* Profile Hero Card */}
      <div className="rounded-3xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-6 shadow-xs animate-reveal-delay-1">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="relative h-22 w-22 shrink-0">
              <div className="flex h-22 w-22 items-center justify-center overflow-hidden rounded-full border-2 border-[#D99B26] bg-[#14243B] text-xl font-bold text-[#D99B26] shadow-sm">
                {customAvatarUrl || adminUser?.profile_image || employee.isAdmin ? (
                  <img
                    src={
                      customAvatarUrl ||
                      adminUser?.profile_image ||
                      "/images/adv-1.jpg"
                    }
                    alt={profile.fullName}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <span>{employee.initials}</span>
                )}
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Change profile photo"
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center rounded-full border border-white bg-[#14243B] text-white shadow-md transition hover:bg-[#B47B14]"
              >
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-[#14243B]">
                  {profile.fullName}
                </h2>
                <span className="rounded-full bg-emerald-50 border border-emerald-200/80 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Available in Chamber
                </span>
              </div>
              <p className="mt-0.5 text-sm font-medium text-[#B47B14]">
                {profile.designation} • Bar Council Reg: {profile.barCouncilNo}
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(employee.isAdmin
                  ? [
                      "Civil Litigation",
                      "Property & Real Estate",
                      "Corporate Advisory",
                    ]
                  : teamNames
                ).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-lg border border-[#E8DFCE] bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-semibold text-[#14243B]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Practice Metrics */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4 border-t sm:border-t-0 sm:border-l border-slate-200/80 pt-4 sm:pt-0 sm:pl-6">
            <div>
              <div className="text-lg font-bold text-[#14243B]">42</div>
              <div className="text-[11px] text-slate-500">Active Cases</div>
            </div>
            <div>
              <div className="text-lg font-bold text-[#14243B]">14</div>
              <div className="text-[11px] text-slate-500">Hearings / Mo</div>
            </div>
            <div>
              <div className="text-lg font-bold text-[#14243B]">86</div>
              <div className="text-[11px] text-slate-500">Clients</div>
            </div>
            <div>
              <div className="text-lg font-bold text-emerald-600">94%</div>
              <div className="text-[11px] text-slate-500">Success Rate</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 animate-reveal-delay-2">
        {(
          [
            { key: "details", label: "Personal & Practice Details", icon: Briefcase },
            { key: "security", label: "Security & Password", icon: ShieldCheck },
            { key: "notifications", label: "Notifications", icon: Bell },
          ] as Array<{
            key: ProfileTab;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }>
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-[#B47B14] to-[#D99B26] text-white shadow-xs"
                  : "border border-slate-200 bg-white/75 text-slate-700 hover:bg-white"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="animate-reveal-delay-3">
        {activeTab === "details" && (
          <form
            onSubmit={handleSaveProfile}
            className="rounded-3xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-6 shadow-xs space-y-5"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <User className="h-3.5 w-3.5 text-[#B47B14]" />
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) =>
                    setProfile({ ...profile, fullName: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Award className="h-3.5 w-3.5 text-[#B47B14]" />
                  Designation
                </label>
                <input
                  type="text"
                  value={profile.designation}
                  onChange={(e) =>
                    setProfile({ ...profile, designation: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Scale className="h-3.5 w-3.5 text-[#B47B14]" />
                  Bar Council Registration No.
                </label>
                <input
                  type="text"
                  value={profile.barCouncilNo}
                  onChange={(e) =>
                    setProfile({ ...profile, barCouncilNo: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Briefcase className="h-3.5 w-3.5 text-[#B47B14]" />
                  Years of Experience
                </label>
                <input
                  type="text"
                  value={profile.experience}
                  onChange={(e) =>
                    setProfile({ ...profile, experience: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Mail className="h-3.5 w-3.5 text-[#B47B14]" />
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Phone className="h-3.5 w-3.5 text-[#B47B14]" />
                  Phone Number
                </label>
                <input
                  type="text"
                  value={profile.phone}
                  onChange={(e) =>
                    setProfile({ ...profile, phone: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Building2 className="h-3.5 w-3.5 text-[#B47B14]" />
                  Practicing Courts
                </label>
                <input
                  type="text"
                  value={profile.courts}
                  onChange={(e) =>
                    setProfile({ ...profile, courts: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <MapPin className="h-3.5 w-3.5 text-[#B47B14]" />
                  Chamber Address
                </label>
                <input
                  type="text"
                  value={profile.chamberAddress}
                  onChange={(e) =>
                    setProfile({ ...profile, chamberAddress: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Practice Bio &amp; Summary
                </label>
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) =>
                    setProfile({ ...profile, bio: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm text-[#14243B] outline-none focus:border-[#B47B14]"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-200/80 pt-4">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-105"
              >
                <Save className="h-4 w-4" />
                Save Profile
              </button>
            </div>
          </form>
        )}

        {activeTab === "security" && (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <form
              onSubmit={handleUpdatePassword}
              className="rounded-3xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center gap-2 text-base font-bold text-[#14243B]">
                <KeyRound className="h-4 w-4 text-[#B47B14]" />
                <span>Change Password</span>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwords.current}
                  onChange={(e) =>
                    setPasswords({ ...passwords, current: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  New Password
                </label>
                <input
                  type="password"
                  value={passwords.next}
                  onChange={(e) =>
                    setPasswords({ ...passwords, next: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm outline-none focus:border-[#B47B14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) =>
                    setPasswords({ ...passwords, confirm: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-200 bg-white/85 px-3.5 py-2.5 text-sm outline-none focus:border-[#B47B14]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-xl bg-[#14243B] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#1E3352]"
              >
                Update Password
              </button>
            </form>

            <div className="rounded-3xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#14243B]">
                    Two-Factor Authentication
                  </h3>
                  <p className="text-xs text-slate-500">
                    Extra security layer for chamber &amp; client records
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTwoFactorEnabled((prev) => !prev);
                    showToast(
                      `Two-Factor Authentication ${
                        !twoFactorEnabled ? "enabled" : "disabled"
                      }.`
                    );
                  }}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    twoFactorEnabled
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {twoFactorEnabled ? "Enabled" : "Disabled"}
                </button>
              </div>

              <div className="border-t border-slate-200/80 pt-4 space-y-2.5">
                <p className="text-xs font-bold text-[#14243B]">
                  Active Sessions
                </p>
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#14243B]">
                    <span>Windows PC • Chrome Browser</span>
                    <span className="text-emerald-600">Current</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Pune, Maharashtra • Active now
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-3 text-xs">
                  <div className="flex items-center justify-between font-semibold text-[#14243B]">
                    <span>iPad Pro • Chamber Tablet</span>
                    <span className="text-slate-400">2 hours ago</span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Pune, Maharashtra • Safari
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "notifications" && (
          <div className="rounded-3xl border border-slate-200 bg-white/65 backdrop-blur-2xl p-6 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-[#14243B]">
              Notification Preferences
            </h3>

            {(
              [
                {
                  key: "hearingReminders",
                  title: "Court Hearing Reminders",
                  desc: "Receive SMS and email alerts 24 hours before scheduled court hearings",
                },
                {
                  key: "approvalAlerts",
                  title: "Admin Approval Requests",
                  desc: "Get notified when staff submit documents, expenses, or visits for approval",
                },
                {
                  key: "callingFollowUps",
                  title: "Calling & Follow-Up Alerts",
                  desc: "Remind me about scheduled client callbacks and missed calls",
                },
                {
                  key: "dailyDigest",
                  title: "Daily Case Digest",
                  desc: "Morning summary of today's cause list and pending tasks at 8:30 AM",
                },
              ] as Array<{
                key: keyof typeof notifications;
                title: string;
                desc: string;
              }>
            ).map((item) => {
              const enabled = notifications[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#14243B]">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifications((prev) => ({
                        ...prev,
                        [item.key]: !prev[item.key],
                      }));
                      showToast("Notification preference updated.");
                    }}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      enabled
                        ? "bg-gradient-to-r from-[#B47B14] to-[#D99B26] text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {enabled ? "On" : "Off"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
