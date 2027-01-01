"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import {
  Building2,
  CheckCircle2,
  Image as ImageIcon,
  Lock,
  Mail,
  Phone,
  Scale,
  User,
  UserPlus,
} from "lucide-react";
import { signupUser } from "../lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [organizationCode, setOrganizationCode] = useState("EMP-1A2B3C");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const signupMutation = useMutation({
    mutationFn: signupUser,
    onSuccess: () => {
      setSuccessMsg("Account created successfully! Redirecting to sign in...");
      setTimeout(() => {
        router.push("/login");
      }, 1200);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    signupMutation.mutate({
      organization_code: organizationCode.trim(),
      full_name: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      profile_image: profileImage.trim() || undefined,
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF7F0] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E8DFCE] bg-white/85 backdrop-blur-2xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-white shadow-md">
            <Scale className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#14243B]">
            Create Employee Account
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Register with your firm organization code to join LegalDesk CRM
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5 text-xs">
          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Organization Code
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={organizationCode}
                onChange={(e) => setOrganizationCode(e.target.value)}
                placeholder="EMP-1A2B3C"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Rahul Verma"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="rahul@sharmalaw.com"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Phone Number
            </label>
            <div className="relative">
              <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91-9876543210"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-[#14243B]">
              Profile Image URL (optional)
            </label>
            <div className="relative">
              <ImageIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="url"
                value={profileImage}
                onChange={(e) => setProfileImage(e.target.value)}
                placeholder="https://example.com/avatar.png"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          {signupMutation.isError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {signupMutation.error instanceof Error
                ? signupMutation.error.message
                : "Signup failed"}
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={signupMutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CA8E1F] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B47B14] disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            {signupMutation.isPending ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#B47B14] hover:underline"
          >
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
