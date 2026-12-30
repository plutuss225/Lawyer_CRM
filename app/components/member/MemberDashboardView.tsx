"use client";

import React from "react";
import { useMember } from "../../context/MemberContext";
import MemberHeader from "./MemberHeader";
import ConveyancingDashboard from "./ConveyancingDashboard";
import FinanceDashboard from "./FinanceDashboard";
import CourtDashboard from "./CourtDashboard";
import TeamDashboardPlaceholder from "./TeamDashboardPlaceholder";

export default function MemberDashboardView() {
  const { activeTeam } = useMember();

  return (
    <div className="space-y-6">
      <MemberHeader />
      {activeTeam === "conveyancing" ? (
        <ConveyancingDashboard />
      ) : activeTeam === "accounts-admin" ? (
        <FinanceDashboard />
      ) : activeTeam === "court" ? (
        <CourtDashboard />
      ) : (
        <TeamDashboardPlaceholder />
      )}
    </div>
  );
}
