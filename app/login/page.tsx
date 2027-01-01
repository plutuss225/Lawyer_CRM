"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Scale, Lock, Mail, LogIn } from "lucide-react";
import { loginUser } from "../lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@lawyercrm.com");
  const [password, setPassword] = useState("123");

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: () => {
      router.push("/");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate({ email, password });
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#E8DFCE] bg-white/85 backdrop-blur-2xl p-8 shadow-xl">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-white shadow-md">
            <Scale className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#14243B]">
            LegalDesk CRM
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Sign in to access your advocate &amp; practice workspace
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-xs">
          <div>
            <label className="mb-1.5 block font-semibold text-[#14243B]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lawyercrm.com"
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block font-semibold text-[#14243B]">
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

          {loginMutation.isError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {loginMutation.error instanceof Error
                ? loginMutation.error.message
                : "Login failed"}
            </div>
          )}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#CA8E1F] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#B47B14] disabled:opacity-60"
          >
            <LogIn className="h-4 w-4" />
            {loginMutation.isPending ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          New employee?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#B47B14] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
