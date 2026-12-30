"use client";

import React from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useMember } from "../../context/MemberContext";
import MemberDashboardView from "../../components/member/MemberDashboardView";

export default function EmployeeDashboardPage() {
  const params = useParams<{ employeeId: string }>();
  const { employees } = useMember();

  const employeeExists = employees.some((e) => e.id === params.employeeId);

  if (!employeeExists) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white/75 backdrop-blur-2xl p-8 text-center shadow-xs">
        <h2 className="text-lg font-bold text-[#14243B]">
          Employee Not Found
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          No employee profile matches ID &ldquo;{params.employeeId}&rdquo;.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
        >
          Back to Employee Login
        </Link>
      </div>
    );
  }

  return <MemberDashboardView />;
}
