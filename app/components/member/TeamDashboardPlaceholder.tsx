"use client";

import React from "react";
import { CheckCircle2, Layers, Shield } from "lucide-react";
import { useMember } from "../../context/MemberContext";
import { TEAM_DEFINITIONS } from "../../data/memberDashboardData";

export default function TeamDashboardPlaceholder() {
  const { activeTeam, currentEmployee, tasks, setActiveTeam } = useMember();
  const team = TEAM_DEFINITIONS[activeTeam];

  const delegatedTasks = tasks.filter(
    (t) =>
      activeTeam === "intern" &&
      t.delegatedToInternId === currentEmployee.id
  );

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white/65 backdrop-blur-4xl p-6 shadow-xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FAF7F0] border border-[#D99B26]/40 text-[#B47B14]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#14243B]">
                {team.name} Dashboard
              </h2>
              <p className="text-xs text-slate-600">{team.description}</p>
            </div>
          </div>

          {currentEmployee.teams.includes("conveyancing") && (
            <button
              type="button"
              onClick={() => setActiveTeam("conveyancing")}
              className="rounded-full bg-[#CA8E1F] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#B47B14] transition"
            >
              Switch to Conveyancing Team
            </button>
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#14243B]">
              <Shield className="h-4 w-4 text-[#CA8E1F]" />
              Authorized Modules for {team.shortName}
            </div>
            <div className="flex flex-wrap gap-2">
              {team.permittedModules.map((mod) => (
                <span
                  key={mod}
                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-[#FAF7F0] px-3 py-1 text-[11px] font-semibold text-[#14243B]"
                >
                  <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                  {mod}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-white/80 p-4">
            <div className="text-xs font-bold text-[#14243B]">
              Team Foundation Status
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {activeTeam === "intern"
                ? `You have ${delegatedTasks.length} delegated task(s) from senior executives.`
                : "This team dashboard uses the shared Member Dashboard foundation and is ready for team-specific widgets."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
