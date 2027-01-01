"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCRM } from "../context/CRMContext";
import { useAuthMe } from "../hooks/useAuthMe";
import { CloseIcon, PlusIcon, SearchIcon } from "../components/Icons";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ApiEmployeeUser,
  ApiTeam,
  AssignmentApiRecord,
  createAssignment,
  createTeam,
  deleteTeam,
  fetchAssignments,
  fetchDesignations,
  fetchTeamById,
  fetchTeamEmployees,
  fetchTeams,
  fetchTeamStats,
  fetchUsers,
  getStoredAuth,
  getStoredOrganizationId,
  updateTeam,
} from "../lib/api";

type DepartmentName =
  | "Conveyancing Team"
  | "Registration Team"
  | "Court Team"
  | "Intern"
  | "Account / Admin";

interface TeamMember {
  id: string;
  name: string;
  department: DepartmentName;
  role: string;
  phone: string;
  email: string;
  specialization: string;
  avatarUrl?: string;
  linkedAdvocateId?: string;
  accountStatus?: string;
  emailVerified?: number;
  lastLogin?: string | null;
  createdAt?: string;
  shiftId?: string | null;
}

const MALE_NAMES = new Set([
  "Sagar Pujari",
  "Vikas Dandge",
  "Prashant Gosavi",
  "Pawan Deshmukh",
  "Vishal Pawar",
  "Yogesh Gaikwad",
  "Nitin Wable",
  "Sagar Sir",
  "Vaibhav Wable",
  "Vrushabh Gaikwad",
  "Pranav Navale",
]);

function getStaffAvatar(name: string, index: number): string {
  if (name === "Manju Shamdasani") return "/images/manju-shamdasani.jpg";
  if (MALE_NAMES.has(name)) {
    return index % 2 === 0 ? "/images/adv-1.jpg" : "/images/adv-3.jpg";
  }
  return index % 2 === 0 ? "/images/adv-2.jpg" : "/images/adv-4.jpg";
}

const DEPARTMENT_MEMBERS: TeamMember[] = [
  // Conveyancing Team (12)
  ...[
    "Tamanna Rohra",
    "Manju Shamdasani",
    "Payal Nagrani",
    "Deepali Chingunde",
    "Priya Gavhane",
    "Dipali Gosavi",
    "Juhi Apar",
    "Ria Madhwani",
    "Madhavi Deshpande",
    "Sagar Pujari",
    "Tejaswee Jagdale",
    "Vikas Dandge",
  ].map((name, i) => ({
    id: `conv-${i + 1}`,
    name,
    department: "Conveyancing Team" as const,
    role: "Conveyancing Executive",
    phone: `+91 98230 10${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Conveyancing & Property Documentation",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Registration Team (6)
  ...[
    "Prashant Gosavi",
    "Pawan Deshmukh",
    "Vishal Pawar",
    "Yogesh Gaikwad",
    "Nitin Wable",
    "Sagar Sir",
  ].map((name, i) => ({
    id: `reg-${i + 1}`,
    name,
    department: "Registration Team" as const,
    role: "Registration Specialist",
    phone: `+91 98231 20${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Sub-Registrar & Stamp Duty",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Court Team (6)
  ...[
    "Vaibhav Wable",
    "Vrushabh Gaikwad",
    "Pranav Navale",
    "Srushti Bhishikar",
    "Rajshri Madake",
    "Kimaya Wable",
  ].map((name, i) => ({
    id: `court-${i + 1}`,
    name,
    department: "Court Team" as const,
    role: "Court Advocate / Clerk",
    phone: `+91 98232 30${String(i + 10).padStart(2, "0")}`,
    email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
    specialization: "Civil & Criminal Litigation",
    avatarUrl: getStaffAvatar(name, i),
  })),

  // Intern (4)
  ...["Perl", "Shrutika Kate", "Kimaya Wable", "Rajshri Madake"].map(
    (name, i) => ({
      id: `intern-${i + 1}`,
      name,
      department: "Intern" as const,
      role: "Legal Intern",
      phone: `+91 98233 40${String(i + 10).padStart(2, "0")}`,
      email: `${name.toLowerCase().replace(/\s+/g, ".")}@legaldesk.in`,
      specialization: "Legal Research & Drafting",
      avatarUrl: getStaffAvatar(name, i),
    })
  ),

  // Account / Admin (1)
  {
    id: "admin-1",
    name: "Shilpa Khedkar",
    department: "Account / Admin",
    role: "Accounts & Admin Manager",
    phone: "+91 98234 50101",
    email: "shilpa.khedkar@legaldesk.in",
    specialization: "Billing, Accounts & Office Administration",
    avatarUrl: getStaffAvatar("Shilpa Khedkar", 0),
  },
];

const DEPARTMENTS: DepartmentName[] = [
  "Conveyancing Team",
  "Registration Team",
  "Court Team",
  "Intern",
  "Account / Admin",
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface TeamGroup {
  id: string;
  name: string;
  scope: "Document" | "Case";
  linkedTarget: string;
  leadName: string;
  memberNames: string[];
  notes?: string;
  createdAt: string;
}

const DOCUMENT_TYPES_FOR_TEAMS = [
  "Agreement to Sale",
  "Deed of Conveyance",
  "Development Agreement",
  "Gift Deed",
  "Leave and Licence",
  "Online Leave and Licence",
  "RERA Complaint",
  "Title Search Report",
];

const INITIAL_TEAMS: TeamGroup[] = [
  {
    id: "team-1",
    name: "Baner Conveyancing Squad",
    scope: "Document",
    linkedTarget: "Agreement to Sale",
    leadName: "Akash More",
    memberNames: ["Akash More", "Neha Joshi", "Rohan Kulkarni"],
    notes: "Handles Baner & Wakad property sale agreements and title checks.",
    createdAt: "30 Dec 2026",
  },
  {
    id: "team-2",
    name: "High Court Litigation Team",
    scope: "Case",
    linkedTarget: "CS/2025/0412 — ABC vs XYZ",
    leadName: "Priya Deshmukh",
    memberNames: ["Priya Deshmukh", "Amit Sharma", "Sneha Patil"],
    notes: "Coordinates pleadings, filings, and hearing appearances.",
    createdAt: "29 Dec 2026",
  },
];

export default function AdvocatesPage() {
  const queryClient = useQueryClient();
  const { cases, setSelectedCase, setIsAddModalOpen } = useCRM();
  const [search, setSearch] = useState("");
  const [mainTab, setMainTab] = useState<"staff" | "teams" | "assignments">(
    "staff"
  );
  const [teams, setTeams] = useState<TeamGroup[]>(INITIAL_TEAMS);
  const [teamStatusFilter, setTeamStatusFilter] = useState<
    "All" | "Active" | "Inactive"
  >("All");
  const [isCreateTeamOpen, setIsCreateTeamOpen] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDescription, setNewTeamDescription] = useState("");
  const [newTeamLeaderId, setNewTeamLeaderId] = useState("");
  const [newTeamStatus, setNewTeamStatus] = useState(true);
  const [newTeamMemberIds, setNewTeamMemberIds] = useState<string[]>([]);
  const [teamMembersMap, setTeamMembersMap] = useState<Record<string, string[]>>(
    () => {
      if (typeof window === "undefined") return {};
      try {
        const saved = localStorage.getItem("legaldesk_team_members_map");
        return saved ? JSON.parse(saved) : {};
      } catch {
        return {};
      }
    }
  );
  const [managingTeamId, setManagingTeamId] = useState<string | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [teamEmployeeStatusFilter, setTeamEmployeeStatusFilter] = useState<
    "active" | "transferred" | "ended" | ""
  >("active");
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editTeamName, setEditTeamName] = useState("");
  const [editTeamDescription, setEditTeamDescription] = useState("");
  const [editTeamLeaderId, setEditTeamLeaderId] = useState("");
  const [editTeamStatus, setEditTeamStatus] = useState(true);
  const [memberPickerSearch, setMemberPickerSearch] = useState("");

  const saveTeamMembersMap = (
    updater: (prev: Record<string, string[]>) => Record<string, string[]>
  ) => {
    setTeamMembersMap((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(
          "legaldesk_team_members_map",
          JSON.stringify(next)
        );
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const [departmentFilter, setDepartmentFilter] = useState<
    "All" | DepartmentName
  >("All");
  const [accountStatus, setAccountStatus] = useState<
    "" | "active" | "inactive"
  >("active");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 10;

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { adminUser } = useAuthMe();
  const storedAuth = getStoredAuth();
  const organizationId =
    getStoredOrganizationId() ||
    (adminUser?.organization_id ? String(adminUser.organization_id) : "") ||
    (storedAuth.user?.organization_id
      ? String(storedAuth.user.organization_id)
      : "");

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState("");
  const [assignTeamId, setAssignTeamId] = useState("");
  const [assignDesignationId, setAssignDesignationId] = useState("");
  const [assignEffectiveFrom, setAssignEffectiveFrom] = useState("");
  const [assignEffectiveTo, setAssignEffectiveTo] = useState("");
  const [assignIsPrimary, setAssignIsPrimary] = useState(true);
  const [assignStatus, setAssignStatus] = useState("active");
  const [assignValidationError, setAssignValidationError] = useState<
    string | null
  >(null);
  const [assignToast, setAssignToast] = useState<string | null>(null);

  const [filterAssignOrgId, setFilterAssignOrgId] = useState("");
  const [filterAssignUserId, setFilterAssignUserId] = useState("");
  const [filterAssignTeamId, setFilterAssignTeamId] = useState("");
  const [filterAssignStatus, setFilterAssignStatus] = useState<
    "" | "active" | "transferred" | "ended"
  >("");

  useEffect(() => {
    if (organizationId && !filterAssignOrgId) {
      setFilterAssignOrgId(organizationId);
    }
  }, [organizationId, filterAssignOrgId]);

  const effectiveAssignOrgId = filterAssignOrgId.trim() || organizationId;

  const designationsQuery = useQuery({
    queryKey: ["designations", organizationId],
    queryFn: () => fetchDesignations(organizationId),
    enabled: Boolean(organizationId),
    retry: false,
  });

  const assignEmployeesQuery = useQuery({
    queryKey: ["users", "assignment-options", organizationId],
    queryFn: () =>
      fetchUsers({
        organization_id: organizationId,
        limit: 100,
      }),
    enabled: Boolean(organizationId),
    retry: false,
  });

  const assignTeamsQuery = useQuery({
    queryKey: ["teams", "assignment-options", organizationId],
    queryFn: () =>
      fetchTeams({
        organization_id: organizationId,
      }),
    enabled: Boolean(organizationId),
    retry: false,
  });

  const assignmentsQuery = useQuery({
    queryKey: [
      "assignments",
      effectiveAssignOrgId,
      filterAssignUserId,
      filterAssignTeamId,
      filterAssignStatus,
    ],
    queryFn: () =>
      fetchAssignments({
        organization_id: effectiveAssignOrgId || undefined,
        user_id: filterAssignUserId || undefined,
        team_id: filterAssignTeamId || undefined,
        status: filterAssignStatus || undefined,
      }),
    enabled: Boolean(storedAuth.token),
    retry: false,
  });

  const teamStatsQuery = useQuery({
    queryKey: ["team-stats", organizationId],
    queryFn: () => fetchTeamStats(organizationId),
    enabled: Boolean(organizationId && storedAuth.token),
    retry: false,
  });

  const teamStatsParsed = useMemo(() => {
    const res = teamStatsQuery.data;
    if (!res) return null;
    const payload = res.data ?? res;
    const sum = payload.summary ?? payload;
    const rows =
      payload.team_wise ?? payload.team_stats ?? payload.teams ?? [];

    const totalTeams = Number(sum.total_teams ?? rows.length);
    const activeTeams = Number(
      sum.active_teams ??
        rows.filter(
          (r) =>
            r.status === true ||
            r.status === 1 ||
            String(r.status).toLowerCase() === "active"
        ).length
    );
    const inactiveTeams = Number(
      sum.inactive_teams ?? Math.max(0, totalTeams - activeTeams)
    );
    const totalAssignedEmployees = Number(
      sum.total_assigned_employees ??
        sum.total_employees ??
        rows.reduce(
          (acc, r) => acc + Number(r.employee_count ?? r.total_employees ?? 0),
          0
        )
    );

    return {
      totalTeams,
      activeTeams,
      inactiveTeams,
      totalAssignedEmployees,
      rows: rows.map((r, idx) => ({
        id: String(r.team_id ?? r.id ?? `stat-${idx}`),
        teamName: r.team_name || r.name || `Team #${idx + 1}`,
        employeeCount: Number(r.employee_count ?? r.total_employees ?? 0),
        teamLeaderId: r.team_leader_id ? String(r.team_leader_id) : "—",
        status:
          r.status === false ||
          r.status === 0 ||
          String(r.status).toLowerCase() === "inactive"
            ? "Inactive"
            : "Active",
      })),
    };
  }, [teamStatsQuery.data]);

  const assignmentsList = useMemo(() => {
    const res = assignmentsQuery.data;
    if (!res) return [];
    const rows: AssignmentApiRecord[] = Array.isArray(res)
      ? res
      : res.assignments ?? res.records ?? res.data ?? [];

    return rows.map((row, idx) => {
      const empMatch = (assignEmployeesQuery.data?.employees ?? []).find(
        (e) => String(e.id) === String(row.user_id)
      );
      const teamMatch = (assignTeamsQuery.data?.teams ?? []).find(
        (t) => String(t.id) === String(row.team_id)
      );
      const desigMatch = (designationsQuery.data ?? []).find(
        (d) => String(d.id) === String(row.designation_id)
      );

      const formatDateCell = (val?: string | null) => {
        if (!val) return "—";
        const d = new Date(val);
        if (Number.isNaN(d.getTime())) return val;
        return d.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
      };

      return {
        id: String(row.id ?? `assign-${idx}`),
        employeeName:
          row.employee_name ||
          row.full_name ||
          row.user?.full_name ||
          row.user?.name ||
          empMatch?.full_name ||
          `Employee #${row.user_id ?? idx + 1}`,
        teamName:
          row.team_name ||
          row.team?.team_name ||
          row.team?.name ||
          teamMatch?.team_name ||
          `Team #${row.team_id ?? "—"}`,
        designationName:
          row.designation_name ||
          row.designation ||
          row.designation_obj?.name ||
          row.designation_obj?.title ||
          desigMatch?.designation_name ||
          desigMatch?.name ||
          (row.designation_id ? String(row.designation_id) : "—"),
        effectiveFrom: formatDateCell(row.effective_from),
        effectiveTo: formatDateCell(row.effective_to),
        isPrimary: Boolean(row.is_primary),
        status: (row.status || "active").toLowerCase(),
      };
    });
  }, [
    assignmentsQuery.data,
    assignEmployeesQuery.data,
    assignTeamsQuery.data,
    designationsQuery.data,
  ]);

  const assignMutation = useMutation({
    mutationFn: createAssignment,
    onSuccess: async (res) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["assignments"] }),
        queryClient.invalidateQueries({ queryKey: ["team-stats"] }),
        queryClient.invalidateQueries({ queryKey: ["team-employees"] }),
        queryClient.invalidateQueries({ queryKey: ["teams"] }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
      ]);
      setIsAssignOpen(false);
      setAssignValidationError(null);
      setAssignToast(res?.message || "Employee assigned successfully.");
      setTimeout(() => setAssignToast(null), 3200);
    },
  });

  const handleOpenAssignModal = () => {
    setAssignUserId("");
    setAssignTeamId("");
    setAssignDesignationId("");
    setAssignEffectiveFrom(new Date().toISOString().split("T")[0]);
    setAssignEffectiveTo("");
    setAssignIsPrimary(true);
    setAssignStatus("active");
    setAssignValidationError(null);
    assignMutation.reset();
    setIsAssignOpen(true);
  };

  const handleSubmitAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    setAssignValidationError(null);
    assignMutation.reset();

    if (!organizationId || organizationId === "string") {
      setAssignValidationError(
        "Valid Organization ID not found for the logged-in admin."
      );
      return;
    }
    if (!assignUserId || assignUserId === "string") {
      setAssignValidationError("Please select a valid employee.");
      return;
    }
    if (!assignTeamId || assignTeamId === "string") {
      setAssignValidationError("Please select a valid team.");
      return;
    }
    if (!assignDesignationId || assignDesignationId === "string") {
      setAssignValidationError("Please select a valid designation.");
      return;
    }
    if (!assignEffectiveFrom) {
      setAssignValidationError("Effective From date is required.");
      return;
    }
    if (assignEffectiveTo && assignEffectiveTo < assignEffectiveFrom) {
      setAssignValidationError(
        "Effective To date cannot be earlier than Effective From."
      );
      return;
    }

    assignMutation.mutate({
      organization_id: organizationId,
      user_id: assignUserId,
      team_id: assignTeamId,
      designation_id: assignDesignationId,
      effective_from: assignEffectiveFrom,
      effective_to: assignEffectiveTo || null,
      is_primary: assignIsPrimary,
      status: assignStatus,
    });
  };

  const usersQuery = useQuery({
    queryKey: [
      "users",
      organizationId,
      debouncedSearch,
      accountStatus,
      page,
      limit,
    ],
    queryFn: () =>
      fetchUsers({
        organization_id: organizationId,
        search: debouncedSearch || undefined,
        account_status: accountStatus || undefined,
        page,
        limit,
      }),
  });

  const apiMembers: TeamMember[] = useMemo(() => {
    const rawList: ApiEmployeeUser[] = usersQuery.data?.employees ?? [];
    return rawList.map((u, i) => {
      const displayName = u.full_name || "Employee";
      const dept = (DEPARTMENTS.find(
        (d) => d.toLowerCase() === (u.department || "").toLowerCase()
      ) || "Conveyancing Team") as DepartmentName;
      return {
        id: String(u.id),
        name: displayName,
        department: dept,
        role: u.role || "Team Member",
        phone: u.phone || "—",
        email: u.email || "—",
        specialization: u.department || "Legal Practice",
        avatarUrl: u.profile_image || getStaffAvatar(displayName, i),
        accountStatus: u.account_status,
        emailVerified: u.email_verified,
        lastLogin: u.last_login,
        createdAt: u.created_at,
        shiftId: u.shift_id,
      };
    });
  }, [usersQuery.data]);

  const activeSourceMembers = usersQuery.isSuccess
    ? apiMembers
    : DEPARTMENT_MEMBERS;

  const [selectedMemberId, setSelectedMemberId] = useState(
    DEPARTMENT_MEMBERS[0].id
  );
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"Profile" | "Cases" | "Activity">(
    "Profile"
  );

  const handleSelectMember = (
    id: string,
    tab?: "Profile" | "Cases" | "Activity"
  ) => {
    setSelectedMemberId(id);
    setDrawerTab(tab ?? "Profile");
    setIsDetailModalOpen(true);
  };

  const filteredMembers = useMemo(() => {
    const q = search.toLowerCase();
    return activeSourceMembers.filter((m) => {
      const matchesSearch =
        usersQuery.isSuccess ||
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q);
      const matchesDept =
        departmentFilter === "All" || m.department === departmentFilter;
      return matchesSearch && matchesDept;
    });
  }, [activeSourceMembers, usersQuery.isSuccess, search, departmentFilter]);

  const selectedMember =
    activeSourceMembers.find((m) => m.id === selectedMemberId) ||
    activeSourceMembers[0] ||
    DEPARTMENT_MEMBERS[0];

  const selectedMemberCases = useMemo(() => {
    return cases.slice(0, 2);
  }, [cases]);

  const teamsQuery = useQuery({
    queryKey: ["teams", organizationId],
    queryFn: () => fetchTeams({ organization_id: organizationId }),
  });

  const teamDetailQuery = useQuery({
    queryKey: ["team", selectedTeamId],
    queryFn: () => fetchTeamById(selectedTeamId!),
    enabled: Boolean(selectedTeamId),
  });

  const activeTeamForEmployees = selectedTeamId || managingTeamId;
  const teamEmployeesQuery = useQuery({
    queryKey: [
      "team-employees",
      activeTeamForEmployees,
      teamEmployeeStatusFilter,
    ],
    queryFn: () =>
      fetchTeamEmployees(activeTeamForEmployees!, {
        status: teamEmployeeStatusFilter || undefined,
      }),
    enabled: Boolean(activeTeamForEmployees),
  });

  const apiTeams: TeamGroup[] = useMemo(() => {
    const rawList: ApiTeam[] = teamsQuery.data?.teams ?? [];
    return rawList.map((t) => {
      const leaderObj = activeSourceMembers.find(
        (m) => m.id === t.team_leader_id
      );
      const leaderName = leaderObj?.name || t.team_leader_id || "Team Leader";
      const isActive = t.status === 1 || t.status === true;
      const formattedDate = t.created_at
        ? new Date(t.created_at).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
          })
        : "—";

      const assignedIds = teamMembersMap[t.id] ?? [];
      const memberNamesList = Array.from(
        new Set([
          leaderName,
          ...assignedIds.map((id) => {
            const found = activeSourceMembers.find((m) => m.id === id);
            return found?.name || id;
          }),
        ])
      );

      return {
        id: t.id,
        name: t.team_name,
        scope: "Case",
        linkedTarget: isActive ? "Active" : "Inactive",
        leadName: leaderName,
        memberNames: memberNamesList,
        notes: t.description,
        createdAt: formattedDate,
      };
    });
  }, [teamsQuery.data, activeSourceMembers, teamMembersMap]);

  const activeSourceTeams = teamsQuery.isSuccess ? apiTeams : teams;

  const filteredTeams = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeSourceTeams.filter((t) => {
      const matchesStatus =
        teamStatusFilter === "All" || t.linkedTarget === teamStatusFilter;
      const matchesSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        (t.notes || "").toLowerCase().includes(q) ||
        t.leadName.toLowerCase().includes(q) ||
        t.memberNames.some((m) => m.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [activeSourceTeams, teamStatusFilter, search]);

  const createTeamMutation = useMutation({
    mutationFn: createTeam,
    onSuccess: (res, variables) => {
      const leaderObj = activeSourceMembers.find(
        (m) => m.id === variables.team_leader_id
      );
      const leaderName = leaderObj?.name || "Team Leader";
      const createdId = res.team?.id || `team-${Date.now()}`;
      const selectedMemberIds = Array.from(
        new Set([variables.team_leader_id, ...newTeamMemberIds])
      );
      const selectedMemberNames = selectedMemberIds.map((id) => {
        const found = activeSourceMembers.find((m) => m.id === id);
        return found?.name || id;
      });

      if (res.team?.id) {
        saveTeamMembersMap((prev) => ({
          ...prev,
          [createdId]: selectedMemberIds,
        }));
      }

      setTeams((prev) => [
        {
          id: createdId,
          name: variables.team_name,
          scope: "Case",
          linkedTarget: variables.status ? "Active" : "Inactive",
          leadName: leaderName,
          memberNames: selectedMemberNames,
          notes: variables.description,
          createdAt: "Today",
        },
        ...prev,
      ]);
      queryClient.invalidateQueries({ queryKey: ["teams", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["team-stats"] });
      setNewTeamName("");
      setNewTeamDescription("");
      setNewTeamStatus(true);
      setNewTeamMemberIds([]);
      setIsCreateTeamOpen(false);
    },
  });

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    const leaderId = newTeamLeaderId || activeSourceMembers[0]?.id || "";
    if (!newTeamName.trim() || !leaderId) return;

    createTeamMutation.mutate({
      organization_id: organizationId,
      team_name: newTeamName.trim(),
      description: newTeamDescription.trim(),
      team_leader_id: leaderId,
      status: newTeamStatus,
    });
  };

  const updateTeamMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: {
        team_name: string;
        description: string;
        team_leader_id: string;
        status: boolean;
      };
    }) => updateTeam(id, payload),
    onSuccess: (_res, variables) => {
      if (!teamsQuery.isSuccess) {
        const leaderObj = activeSourceMembers.find(
          (m) => m.id === variables.payload.team_leader_id
        );
        const leaderName = leaderObj?.name || "Team Leader";
        setTeams((prev) =>
          prev.map((t) =>
            t.id === variables.id
              ? {
                  ...t,
                  name: variables.payload.team_name,
                  notes: variables.payload.description,
                  leadName: leaderName,
                  linkedTarget: variables.payload.status ? "Active" : "Inactive",
                }
              : t
          )
        );
      }
      queryClient.invalidateQueries({ queryKey: ["teams", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["team", variables.id] });
      setEditingTeamId(null);
    },
  });

  const openEditTeamModal = (teamId: string) => {
    const rawApiTeam = teamsQuery.data?.teams.find((t) => t.id === teamId);
    const localTeam = activeSourceTeams.find((t) => t.id === teamId);
    if (rawApiTeam) {
      setEditTeamName(rawApiTeam.team_name || "");
      setEditTeamDescription(rawApiTeam.description || "");
      setEditTeamLeaderId(
        rawApiTeam.team_leader_id || activeSourceMembers[0]?.id || ""
      );
      setEditTeamStatus(
        rawApiTeam.status === 1 || rawApiTeam.status === true
      );
    } else if (localTeam) {
      const matchedLeader = activeSourceMembers.find(
        (m) => m.name === localTeam.leadName
      );
      setEditTeamName(localTeam.name);
      setEditTeamDescription(localTeam.notes || "");
      setEditTeamLeaderId(
        matchedLeader?.id || activeSourceMembers[0]?.id || ""
      );
      setEditTeamStatus(localTeam.linkedTarget !== "Inactive");
    }
    updateTeamMutation.reset();
    setEditingTeamId(teamId);
  };

  const handleUpdateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeamId) return;
    const leaderId = editTeamLeaderId || activeSourceMembers[0]?.id || "";
    if (!editTeamName.trim() || !leaderId) return;

    updateTeamMutation.mutate({
      id: editingTeamId,
      payload: {
        team_name: editTeamName.trim(),
        description: editTeamDescription.trim(),
        team_leader_id: leaderId,
        status: editTeamStatus,
      },
    });
  };

  const deleteTeamMutation = useMutation({
    mutationFn: deleteTeam,
    onSuccess: (_res, deletedId) => {
      setTeams((prev) => prev.filter((t) => t.id !== deletedId));
      saveTeamMembersMap((prev) => {
        if (!(deletedId in prev)) return prev;
        const next = { ...prev };
        delete next[deletedId];
        return next;
      });
      if (selectedTeamId === deletedId) {
        setSelectedTeamId(null);
      }
      queryClient.invalidateQueries({ queryKey: ["teams", organizationId] });
      queryClient.invalidateQueries({ queryKey: ["team-stats"] });
      queryClient.removeQueries({ queryKey: ["team", deletedId] });
    },
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/"
            className="text-xs font-medium text-slate-500 hover:text-[#14243B]"
          >
            ← Back to Dashboard
          </Link>
          <div className="mt-1 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14243B] text-[#D99B26] border border-[#D99B26]/50 shadow-xs">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#14243B]">
                Teams &amp; Staff
              </h2>
              <p className="text-xs text-slate-500">
                Manage staff directory and create dedicated teams for any document
                or case
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white/80 p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setMainTab("staff")}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                mainTab === "staff"
                  ? "bg-[#14243B] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              Staff ({usersQuery.data?.pagination?.total ?? activeSourceMembers.length})
            </button>
            <button
              type="button"
              onClick={() => setMainTab("teams")}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                mainTab === "teams"
                  ? "bg-[#14243B] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              Teams ({activeSourceTeams.length})
            </button>
            <button
              type="button"
              onClick={() => setMainTab("assignments")}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition ${
                mainTab === "assignments"
                  ? "bg-[#14243B] text-white shadow-xs"
                  : "text-slate-600 hover:text-[#14243B]"
              }`}
            >
              Employee Assignments ({assignmentsList.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenAssignModal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#CB8F1F]/60 bg-white px-4 py-2 text-sm font-semibold text-[#14243B] shadow-xs hover:bg-[#FAF7F0] transition"
          >
            <UserPlus className="w-4 h-4 text-[#B47B14]" />
            <span>Assign Employee</span>
          </button>

          {mainTab === "staff" ? (
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#CB8F1F] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#B47B14] transition"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Add Member</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                const defaultLeaderId = activeSourceMembers[0]?.id || "";
                setNewTeamLeaderId(defaultLeaderId);
                setNewTeamMemberIds(defaultLeaderId ? [defaultLeaderId] : []);
                createTeamMutation.reset();
                setIsCreateTeamOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#CB8F1F] px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-[#B47B14] transition"
            >
              <PlusIcon className="w-4 h-4" />
              <span>Create Team</span>
            </button>
          )}
        </div>
      </div>

      {mainTab === "teams" ? (
        <div className="space-y-5">
          {/* Team Statistics (GET /api/teams/stats) */}
          {teamStatsQuery.isLoading ? (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 py-6 text-xs font-medium text-[#14243B]">
              <Loader2 className="h-4 w-4 animate-spin text-[#B47B14]" />
              <span>Loading team statistics...</span>
            </div>
          ) : teamStatsQuery.isError ? (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>
                {teamStatsQuery.error instanceof Error
                  ? teamStatsQuery.error.message
                  : "Failed to load team statistics."}
              </span>
            </div>
          ) : teamStatsParsed ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Total Teams
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#14243B]">
                    {teamStatsParsed.totalTeams}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Active Teams
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-emerald-600">
                    {teamStatsParsed.activeTeams}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Inactive Teams
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-slate-500">
                    {teamStatsParsed.inactiveTeams}
                  </div>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-4 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Total Assigned Employees
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#B47B14]">
                    {teamStatsParsed.totalAssignedEmployees}
                  </div>
                </div>
              </div>

              {/* Team-Wise Employee Count Bar Chart */}
              {teamStatsParsed.rows.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white/80 p-5 shadow-xs">
                  <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-[#14243B]">
                    Team-Wise Employee Comparison
                  </h3>
                  <div className="h-60 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={teamStatsParsed.rows}
                        margin={{ top: 8, right: 16, left: -12, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#EFE9DA" />
                        <XAxis
                          dataKey="teamName"
                          tick={{ fontSize: 11, fill: "#14243B" }}
                          axisLine={{ stroke: "#E6DFCE" }}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: "#5C667A" }}
                          axisLine={{ stroke: "#E6DFCE" }}
                        />
                        <Tooltip
                          contentStyle={{
                            borderRadius: "12px",
                            borderColor: "#E6DFCE",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="employeeCount"
                          name="Employees"
                          fill="#B47B14"
                          radius={[8, 8, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/80 shadow-xs">
                <div className="border-b border-slate-200 bg-[#FAF7F0]/80 px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Team-Wise Employee Table
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-500">
                        <th className="px-5 py-3">Team Name</th>
                        <th className="px-4 py-3">Employee Count</th>
                        <th className="px-4 py-3">Team Leader ID</th>
                        <th className="px-5 py-3">Team Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {teamStatsParsed.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-5 py-6 text-center text-slate-500"
                          >
                            No team statistics available.
                          </td>
                        </tr>
                      ) : (
                        teamStatsParsed.rows.map((row) => (
                          <tr key={row.id} className="hover:bg-[#FAF7F0]/50">
                            <td className="px-5 py-3 font-semibold text-[#14243B]">
                              {row.teamName}
                            </td>
                            <td className="px-4 py-3 font-bold text-[#14243B]">
                              {row.employeeCount}
                            </td>
                            <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                              {row.teamLeaderId}
                            </td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                                  row.status === "Active"
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-slate-200 bg-slate-100 text-slate-600"
                                }`}
                              >
                                {row.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : null}

          {/* Teams Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/75 backdrop-blur-md p-3 shadow-xs">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search teams, linked document/case, or members..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["All", "Active", "Inactive"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setTeamStatusFilter(st)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                    teamStatusFilter === st
                      ? "bg-[#CA8E1F] text-white"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st === "All" ? "All Teams" : st}
                </button>
              ))}
            </div>
          </div>

          {teamsQuery.isError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {teamsQuery.error instanceof Error
                ? teamsQuery.error.message
                : "Failed to load teams from API."}
            </div>
          )}

          {deleteTeamMutation.isError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
              {deleteTeamMutation.error instanceof Error
                ? deleteTeamMutation.error.message
                : "Failed to delete team."}
            </div>
          )}

          {teamsQuery.isLoading && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white/70 p-5"
                />
              ))}
            </div>
          )}

          {/* Teams Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 border-l-4 border-l-[#C5A065] bg-white/80 backdrop-blur-md p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                        team.linkedTarget === "Active"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      {team.linkedTarget}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {team.createdAt}
                    </span>
                  </div>

                  <h3 className="mt-2.5 text-base font-bold text-[#14243B]">
                    {team.name}
                  </h3>
                  {team.notes && (
                    <p className="mt-2 text-xs text-slate-600">{team.notes}</p>
                  )}

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <div className="text-[11px] text-slate-500">
                      Team Leader:{" "}
                      <span className="font-semibold text-[#14243B]">
                        {team.leadName}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {team.memberNames.map((m) => (
                        <span
                          key={m}
                          className="rounded-full border border-slate-200 bg-[#FAF7F0] px-2.5 py-0.5 text-[11px] font-medium text-[#14243B]"
                        >
                          {m}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedTeamId(team.id)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14243B] hover:border-[#CA8E1F] hover:bg-[#FAF7F0]"
                    >
                      👁️ View
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditTeamModal(team.id)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14243B] hover:border-[#CA8E1F] hover:bg-[#FAF7F0]"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMemberPickerSearch("");
                        setManagingTeamId(team.id);
                      }}
                      className="rounded-lg border border-[#CA8E1F]/40 bg-[#FAF7F0] px-2.5 py-1 text-[11px] font-semibold text-[#B47B14] hover:bg-[#CA8E1F]/15"
                    >
                      + Members
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={
                      deleteTeamMutation.isPending &&
                      deleteTeamMutation.variables === team.id
                    }
                    onClick={() => deleteTeamMutation.mutate(team.id)}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                  >
                    {deleteTeamMutation.isPending &&
                    deleteTeamMutation.variables === team.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </div>
            ))}

            {filteredTeams.length === 0 && !teamsQuery.isLoading && (
              <div className="col-span-full rounded-2xl border border-slate-200 bg-white/75 p-10 text-center text-sm text-slate-500">
                No teams found.
              </div>
            )}
          </div>
        </div>
      ) : mainTab === "assignments" ? (
        <div className="space-y-5">
          {/* Assignments Filter Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white/75 backdrop-blur-md p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Organization ID
              </label>
              <input
                type="text"
                value={filterAssignOrgId}
                onChange={(e) => setFilterAssignOrgId(e.target.value)}
                placeholder="Organization ID"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#14243B] outline-none focus:border-[#CA8E1F]"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Employee
              </label>
              <select
                value={filterAssignUserId}
                onChange={(e) => setFilterAssignUserId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#14243B] outline-none focus:border-[#CA8E1F]"
              >
                <option value="">All Employees</option>
                {(assignEmployeesQuery.data?.employees ?? []).map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.full_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Team
              </label>
              <select
                value={filterAssignTeamId}
                onChange={(e) => setFilterAssignTeamId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#14243B] outline-none focus:border-[#CA8E1F]"
              >
                <option value="">All Teams</option>
                {(assignTeamsQuery.data?.teams ?? []).map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.team_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-500">
                Status
              </label>
              <select
                value={filterAssignStatus}
                onChange={(e) =>
                  setFilterAssignStatus(
                    e.target.value as "" | "active" | "transferred" | "ended"
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-[#14243B] outline-none focus:border-[#CA8E1F]"
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="transferred">Transferred</option>
                <option value="ended">Ended</option>
              </select>
            </div>
          </div>

          {/* Loading & Error States */}
          {assignmentsQuery.isLoading && (
            <div className="flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white/80 py-12 text-sm font-medium text-[#14243B]">
              <Loader2 className="h-5 w-5 animate-spin text-[#B47B14]" />
              <span>Loading employee assignments...</span>
            </div>
          )}

          {assignmentsQuery.isError && (
            <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-medium text-rose-700">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>
                {assignmentsQuery.error instanceof Error
                  ? assignmentsQuery.error.message
                  : "Failed to load employee assignments."}
              </span>
            </div>
          )}

          {/* Assignments Table */}
          {!assignmentsQuery.isLoading && !assignmentsQuery.isError && (
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white/85 backdrop-blur-md shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 bg-[#FAF7F0]/80 text-[11px] font-bold uppercase tracking-wider text-[#14243B]">
                      <th className="px-5 py-3.5">Employee Name</th>
                      <th className="px-4 py-3.5">Team</th>
                      <th className="px-4 py-3.5">Designation</th>
                      <th className="px-4 py-3.5">Effective From</th>
                      <th className="px-4 py-3.5">Effective To</th>
                      <th className="px-4 py-3.5">Primary Assignment</th>
                      <th className="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {assignmentsList.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-5 py-12 text-center text-sm text-slate-500"
                        >
                          No employee assignments found.
                        </td>
                      </tr>
                    ) : (
                      assignmentsList.map((a) => (
                        <tr key={a.id} className="hover:bg-[#FAF7F0]/50">
                          <td className="px-5 py-3.5 font-semibold text-[#14243B]">
                            {a.employeeName}
                          </td>
                          <td className="px-4 py-3.5 text-xs font-medium text-slate-700">
                            {a.teamName}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {a.designationName}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {a.effectiveFrom}
                          </td>
                          <td className="px-4 py-3.5 text-xs text-slate-600">
                            {a.effectiveTo}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                                a.isPrimary
                                  ? "border-amber-200 bg-amber-50 text-[#B47B14]"
                                  : "border-slate-200 bg-slate-50 text-slate-600"
                              }`}
                            >
                              {a.isPrimary ? "Primary" : "Secondary"}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                a.status === "active"
                                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                  : a.status === "transferred"
                                  ? "border-blue-200 bg-blue-50 text-blue-700"
                                  : "border-rose-200 bg-rose-50 text-rose-700"
                              }`}
                            >
                              {a.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      ) : (
        <>

      {/* Department KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <button
          type="button"
          onClick={() => setDepartmentFilter("All")}
          className={`rounded-2xl border bg-white/75 backdrop-blur-md p-3.5 text-left shadow-xs transition ${departmentFilter === "All"
            ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
            : "border-slate-200 hover:border-slate-300"
            }`}
        >
          <p className="text-xl font-bold text-[#14243B]">
            {DEPARTMENT_MEMBERS.length}
          </p>
          <p className="text-xs font-medium text-slate-500">All Members</p>
        </button>
        {DEPARTMENTS.map((dept) => {
          const count = DEPARTMENT_MEMBERS.filter(
            (m) => m.department === dept
          ).length;
          const active = departmentFilter === dept;
          return (
            <button
              key={dept}
              type="button"
              onClick={() => setDepartmentFilter(dept)}
              className={`rounded-2xl border bg-white/75 backdrop-blur-md p-3.5 text-left shadow-xs transition ${active
                ? "border-[#CA8E1F] ring-1 ring-[#CA8E1F]/30"
                : "border-slate-200 hover:border-slate-300"
                }`}
            >
              <p className="text-xl font-bold text-[#14243B]">{count}</p>
              <p className="truncate text-xs font-medium text-slate-500">
                {dept}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Department Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/75 backdrop-blur-md p-3 shadow-xs">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by full_name, email, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-[#CA8E1F]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={accountStatus}
            onChange={(e) => {
              setAccountStatus(e.target.value as "" | "active" | "inactive");
              setPage(1);
            }}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#14243B] outline-none focus:border-[#CA8E1F]"
          >
            <option value="active">Status: Active</option>
            <option value="inactive">Status: Inactive</option>
            <option value="">Status: All</option>
          </select>

          <div className="flex flex-wrap gap-1.5">
            {(["All", ...DEPARTMENTS] as const).map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartmentFilter(dept)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${departmentFilter === dept
                  ? "bg-[#CA8E1F] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>
      </div>

      {usersQuery.isLoading && (
        <div className="rounded-2xl border border-slate-200 bg-white/75 p-4 text-center text-xs font-medium text-slate-500">
          Loading employees from server...
        </div>
      )}

      {usersQuery.isError && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/80 p-3 text-xs font-medium text-amber-800">
          Could not reach live employees API (
          {usersQuery.error instanceof Error
            ? usersQuery.error.message
            : "Error"}
          ). Showing directory fallback.
        </div>
      )}

      {/* Employee Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredMembers.map((member) => {
          const isSelected = isDetailModalOpen && member.id === selectedMember?.id;
          return (
            <div
              key={member.id}
              onClick={() => handleSelectMember(member.id)}
              className={`cursor-pointer rounded-2xl border border-l-4 border-l-[#C5A065] bg-white/80 backdrop-blur-md p-4 shadow-xs transition ${isSelected
                ? "border-[#C5A065] ring-1 ring-[#C5A065]/30"
                : "border-slate-200 hover:border-slate-300"
                }`}
            >
              <div className="flex items-start justify-between">
                {member.avatarUrl ? (
                  <div className="h-13 w-13 shrink-0 overflow-hidden rounded-full border-2 border-[#D99B26]/70 bg-white shadow-xs">
                    <img
                      src={member.avatarUrl}
                      alt={member.name}
                      className={`h-full w-full object-cover object-top ${member.avatarUrl.includes("manju-shamdasani")
                        ? "scale-125"
                        : ""
                        }`}
                    />
                  </div>
                ) : (
                  <div className="flex h-13 w-13 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-xs font-bold text-white">
                    {getInitials(member.name)}
                  </div>
                )}
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  Active
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-[#14243B]">
                {member.name}
              </h3>
              <p className="text-xs text-slate-500">{member.role}</p>

              <div className="mt-3 space-y-1 text-xs text-slate-600">
                <p>📞 {member.phone}</p>
                <p className="truncate">✉️ {member.email}</p>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="rounded-md bg-[#FAF7F0] border border-[#E8DFCE] px-2.5 py-1 text-[11px] font-semibold text-[#B47B14]">
                  {member.department}
                </span>
              </div>

              <div className="mt-4 flex gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectMember(member.id, "Profile");
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                >
                  👁️ View
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectMember(member.id, "Cases");
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#C5A065] hover:bg-[#C5A065]/10 hover:text-[#14243B] transition"
                >
                  ⚖️ Cases
                </button>
              </div>
            </div>
              );
          })}

              {filteredMembers.length === 0 && !usersQuery.isLoading && (
                <div className="col-span-full rounded-2xl border border-slate-200 bg-white/75 p-10 text-center text-sm text-slate-500">
                  No employees found.
                </div>
              )}
            </div>

        {
            usersQuery.data?.pagination && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/75 px-4 py-3 text-xs text-slate-600">
                <span>
                  Total: <strong>{usersQuery.data.pagination.total}</strong>{" "}
                  employees • Page{" "}
                  <strong>{usersQuery.data.pagination.page}</strong> of{" "}
                  <strong>
                    {Math.max(1, usersQuery.data.pagination.total_pages)}
                  </strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#14243B] disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={
                      page >= (usersQuery.data.pagination.total_pages || 1)
                    }
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-[#14243B] disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )
          }
        </>
      )}

      {/* Create Team Modal */}
      {isCreateTeamOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setIsCreateTeamOpen(false)}
        >
          <form
            onSubmit={handleCreateTeam}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Create Team
              </h3>
              <button
                type="button"
                onClick={() => setIsCreateTeamOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={newTeamName}
                  onChange={(e) => setNewTeamName(e.target.value)}
                  placeholder="e.g., Litigation Team"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={newTeamDescription}
                  onChange={(e) => setNewTeamDescription(e.target.value)}
                  placeholder="Handles civil and criminal litigation cases"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Team Leader
                  </label>
                  <select
                    required
                    value={newTeamLeaderId || activeSourceMembers[0]?.id || ""}
                    onChange={(e) => setNewTeamLeaderId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    {activeSourceMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={newTeamStatus ? "true" : "false"}
                    onChange={(e) => setNewTeamStatus(e.target.value === "true")}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="true">Active (true)</option>
                    <option value="false">Inactive (false)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block font-semibold text-slate-700">
                  Team Members ({newTeamMemberIds.length} selected)
                </label>
                <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 bg-[#FAF7F0]/50 p-2">
                  <div className="flex flex-wrap gap-1.5">
                    {activeSourceMembers.map((m) => {
                      const isSelected =
                        newTeamMemberIds.includes(m.id) ||
                        m.id === (newTeamLeaderId || activeSourceMembers[0]?.id);
                      const isLeader =
                        m.id === (newTeamLeaderId || activeSourceMembers[0]?.id);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            if (isLeader) return;
                            setNewTeamMemberIds((prev) =>
                              prev.includes(m.id)
                                ? prev.filter((id) => id !== m.id)
                                : [...prev, m.id]
                            );
                          }}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                            isSelected
                              ? "bg-[#14243B] text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-[#CA8E1F]"
                          }`}
                        >
                          {isSelected ? "✓ " : "+ "}
                          {m.name}
                          {isLeader ? " (Lead)" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {createTeamMutation.isError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {createTeamMutation.error instanceof Error
                    ? createTeamMutation.error.message
                    : "Failed to create team"}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsCreateTeamOpen(false)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={createTeamMutation.isPending}
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14] disabled:opacity-60"
              >
                {createTeamMutation.isPending ? "Creating..." : "Create Team"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Manage Team Members Modal */}
      {managingTeamId &&
        (() => {
          const managingTeam = activeSourceTeams.find(
            (t) => t.id === managingTeamId
          );
          if (!managingTeam) return null;
          const rawApiTeam = teamsQuery.data?.teams.find(
            (t) => t.id === managingTeamId
          );
          const leaderId = rawApiTeam?.team_leader_id;
          const apiAssignedIds =
            teamEmployeesQuery.data?.team?.id === managingTeamId
              ? teamEmployeesQuery.data.employees.map((e) => e.id)
              : [];
          const currentIds = Array.from(
            new Set([
              ...(teamMembersMap[managingTeamId] ?? []),
              ...apiAssignedIds,
            ])
          );
          const filteredPickerMembers = activeSourceMembers.filter(
            (m) =>
              !memberPickerSearch.trim() ||
              m.name.toLowerCase().includes(memberPickerSearch.toLowerCase()) ||
              m.email.toLowerCase().includes(memberPickerSearch.toLowerCase())
          );

          return (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
              onClick={() => setManagingTeamId(null)}
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h3 className="text-base font-bold text-[#14243B]">
                      Manage Team Members
                    </h3>
                    <p className="text-xs text-slate-500">
                      {managingTeam.name} • Lead: {managingTeam.leadName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setManagingTeamId(null)}
                    className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="relative">
                    <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={memberPickerSearch}
                      onChange={(e) => setMemberPickerSearch(e.target.value)}
                      placeholder="Search staff by name or email..."
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-700 outline-none focus:border-[#CA8E1F]"
                    />
                  </div>

                  <div className="max-h-64 space-y-1.5 overflow-y-auto rounded-2xl border border-slate-200 bg-[#FAF7F0]/50 p-2.5">
                    {filteredPickerMembers.map((m) => {
                      const isLeader = m.id === leaderId;
                      const isAdded = isLeader || currentIds.includes(m.id);
                      return (
                        <div
                          key={m.id}
                          className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white px-3 py-2"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#14243B]">
                              {m.name}
                              {isLeader ? " (Team Leader)" : ""}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {m.email}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={isLeader}
                            onClick={() => {
                              saveTeamMembersMap((prev) => {
                                const existing = prev[managingTeamId] ?? [];
                                const nextIds = existing.includes(m.id)
                                  ? existing.filter((id) => id !== m.id)
                                  : [...existing, m.id];
                                return { ...prev, [managingTeamId]: nextIds };
                              });
                              if (!teamsQuery.isSuccess) {
                                setTeams((prev) =>
                                  prev.map((t) => {
                                    if (t.id !== managingTeamId) return t;
                                    const has = t.memberNames.includes(m.name);
                                    return {
                                      ...t,
                                      memberNames: has
                                        ? t.memberNames.filter(
                                            (n) => n !== m.name
                                          )
                                        : [...t.memberNames, m.name],
                                    };
                                  })
                                );
                              }
                            }}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                              isLeader
                                ? "bg-amber-50 text-[#B47B14] border border-amber-200"
                                : isAdded
                                  ? "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                                  : "bg-[#14243B] text-white hover:bg-[#1e3557]"
                            }`}
                          >
                            {isLeader
                              ? "Leader"
                              : isAdded
                                ? "Remove"
                                : "+ Add"}
                          </button>
                        </div>
                      );
                    })}
                    {filteredPickerMembers.length === 0 && (
                      <p className="py-4 text-center text-xs text-slate-400">
                        No matching staff found.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setManagingTeamId(null)}
                    className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14]"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Team Details Modal (GET /api/teams/{id}) */}
      {selectedTeamId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setSelectedTeamId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 border-t-4 border-t-[#C5A065] bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Team Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedTeamId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            {teamDetailQuery.isLoading ? (
              <div className="mt-4 space-y-3">
                <div className="h-6 w-1/2 animate-pulse rounded-lg bg-slate-100" />
                <div className="h-16 w-full animate-pulse rounded-xl bg-slate-100" />
                <div className="h-20 w-full animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : teamDetailQuery.isError ? (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
                {teamDetailQuery.error instanceof Error
                  ? teamDetailQuery.error.message
                  : "Team not found."}
              </div>
            ) : (
              (() => {
                const detail =
                  teamDetailQuery.data?.team ?? teamDetailQuery.data?.data;
                if (!detail) {
                  return (
                    <p className="mt-4 text-xs text-slate-500">
                      No team details available.
                    </p>
                  );
                }
                const leaderObj = activeSourceMembers.find(
                  (m) => m.id === detail.team_leader_id
                );
                const leaderName =
                  leaderObj?.name || detail.team_leader_id || "—";
                const isActive =
                  detail.status === 1 || detail.status === true;
                const assignedIds = teamMembersMap[detail.id] ?? [];
                const memberNames = Array.from(
                  new Set([
                    leaderName,
                    ...assignedIds.map((id) => {
                      const found = activeSourceMembers.find(
                        (m) => m.id === id
                      );
                      return found?.name || id;
                    }),
                  ])
                );

                return (
                  <div className="mt-4 space-y-4 text-xs">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-bold text-[#14243B]">
                          {detail.team_name}
                        </h4>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          ID: {detail.id}
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                        }`}
                      >
                        {isActive ? "Active" : "Inactive"}
                      </span>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#FAF7F0]/60 p-3.5">
                      <p className="font-semibold text-slate-500">Description</p>
                      <p className="mt-1 text-slate-700">
                        {detail.description || "No description provided."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl border border-slate-200 p-3">
                        <p className="text-[11px] text-slate-500">Team Leader</p>
                        <p className="mt-0.5 font-semibold text-[#14243B]">
                          {leaderName}
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 p-3">
                        <p className="text-[11px] text-slate-500">Created At</p>
                        <p className="mt-0.5 font-semibold text-[#14243B]">
                          {detail.created_at
                            ? new Date(detail.created_at).toLocaleDateString(
                                "en-IN",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )
                            : "—"}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-slate-700">
                          Assigned Employees (
                          {teamEmployeesQuery.data?.employees?.length ??
                            memberNames.length}
                          )
                        </p>
                        <select
                          value={teamEmployeeStatusFilter}
                          onChange={(e) =>
                            setTeamEmployeeStatusFilter(
                              e.target.value as
                                | "active"
                                | "transferred"
                                | "ended"
                                | ""
                            )
                          }
                          className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 outline-none focus:border-[#CA8E1F]"
                        >
                          <option value="active">Status: Active</option>
                          <option value="transferred">
                            Status: Transferred
                          </option>
                          <option value="ended">Status: Ended</option>
                          <option value="">All Statuses</option>
                        </select>
                      </div>

                      {teamEmployeesQuery.isLoading ? (
                        <div className="space-y-2">
                          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                          <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
                        </div>
                      ) : teamEmployeesQuery.isError ? (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
                          {teamEmployeesQuery.error instanceof Error
                            ? teamEmployeesQuery.error.message
                            : "Failed to load team employees."}
                        </div>
                      ) : teamEmployeesQuery.data?.employees &&
                        teamEmployeesQuery.data.employees.length > 0 ? (
                        <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                          {teamEmployeesQuery.data.employees.map((emp) => (
                            <div
                              key={emp.assignment_id || emp.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-[#FAF7F0]/60 px-3 py-2"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <p className="truncate font-semibold text-[#14243B]">
                                    {emp.full_name}
                                  </p>
                                  {(emp.is_primary === 1 ||
                                    emp.is_primary === true) && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-[#B47B14]">
                                      Primary
                                    </span>
                                  )}
                                </div>
                                <p className="truncate text-[11px] text-slate-500">
                                  {emp.email} • {emp.phone}
                                </p>
                              </div>
                              <span
                                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold capitalize ${
                                  emp.assignment_status === "active"
                                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                    : "bg-slate-100 text-slate-600 border border-slate-200"
                                }`}
                              >
                                {emp.assignment_status}
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-200 px-3 py-4 text-center text-[11px] text-slate-500">
                          No{" "}
                          {teamEmployeeStatusFilter
                            ? `${teamEmployeeStatusFilter} `
                            : ""}
                          employees assigned to this team.
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => {
                          const id = detail.id;
                          setSelectedTeamId(null);
                          openEditTeamModal(id);
                        }}
                        className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#14243B] hover:border-[#CA8E1F]"
                      >
                        Edit Team
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const id = detail.id;
                          setSelectedTeamId(null);
                          setMemberPickerSearch("");
                          setManagingTeamId(id);
                        }}
                        className="rounded-full border border-[#CA8E1F]/50 bg-[#FAF7F0] px-4 py-2 text-xs font-semibold text-[#B47B14] hover:bg-[#CA8E1F]/15"
                      >
                        Manage Members
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedTeamId(null)}
                        className="rounded-full bg-[#14243B] px-5 py-2 text-xs font-semibold text-white"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* Edit Team Modal (PATCH /api/teams/{id}) */}
      {editingTeamId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-xs"
          onClick={() => setEditingTeamId(null)}
        >
          <form
            onSubmit={handleUpdateTeam}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#14243B]">
                Update Team
              </h3>
              <button
                type="button"
                onClick={() => setEditingTeamId(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Team Name
                </label>
                <input
                  type="text"
                  required
                  value={editTeamName}
                  onChange={(e) => setEditTeamName(e.target.value)}
                  placeholder="e.g., Litigation Team"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div>
                <label className="mb-1 block font-semibold text-slate-700">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={editTeamDescription}
                  onChange={(e) => setEditTeamDescription(e.target.value)}
                  placeholder="Team description"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Team Leader
                  </label>
                  <select
                    required
                    value={editTeamLeaderId || activeSourceMembers[0]?.id || ""}
                    onChange={(e) => setEditTeamLeaderId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    {activeSourceMembers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={editTeamStatus ? "true" : "false"}
                    onChange={(e) => setEditTeamStatus(e.target.value === "true")}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-700 outline-none focus:border-[#CA8E1F]"
                  >
                    <option value="true">Active (true)</option>
                    <option value="false">Inactive (false)</option>
                  </select>
                </div>
              </div>

              {updateTeamMutation.isError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                  {updateTeamMutation.error instanceof Error
                    ? updateTeamMutation.error.message
                    : "Failed to update team"}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingTeamId(null)}
                className="rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={updateTeamMutation.isPending}
                className="rounded-full bg-[#CA8E1F] px-5 py-2 text-xs font-semibold text-white hover:bg-[#B47B14] disabled:opacity-60"
              >
                {updateTeamMutation.isPending ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

          {/* Member Detail Modal Popup */ }
          {
            isDetailModalOpen && selectedMember && (
              <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-transparent backdrop-blur-[2px] p-4"
                onClick={() => setIsDetailModalOpen(false)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 border-t-4 border-t-[#C5A065] bg-[#FAF7F0]/95 backdrop-blur-2xl p-6 shadow-2xl animate-reveal"
                >
                  <button
                    type="button"
                    onClick={() => setIsDetailModalOpen(false)}
                    aria-label="Close member details"
                    className="absolute right-4 top-4 rounded-xl border border-slate-200 bg-white/80 p-1.5 text-slate-500 transition hover:bg-white hover:text-[#14243B]"
                  >
                    <CloseIcon className="h-4 w-4" />
                  </button>

                  <div className="flex items-center gap-4 pr-8">
                    {selectedMember.avatarUrl ? (
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border-2 border-[#D99B26]/70 bg-white shadow-xs">
                        <img
                          src={selectedMember.avatarUrl}
                          alt={selectedMember.name}
                          className={`h-full w-full object-cover object-top ${selectedMember.avatarUrl.includes("manju-shamdasani")
                            ? "scale-125"
                            : ""
                            }`}
                        />
                      </div>
                    ) : (
                      <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#B47B14] to-[#D99B26] text-base font-bold text-white">
                        {getInitials(selectedMember.name)}
                      </div>
                    )}
                    <div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                        {selectedMember.department}
                      </span>
                      <h3 className="mt-1 text-lg font-bold text-[#14243B]">
                        {selectedMember.name}
                      </h3>
                      <p className="text-xs text-slate-500">{selectedMember.role}</p>
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="mt-5 flex gap-5 border-b border-slate-200 text-xs font-semibold">
                    {(["Profile", "Cases", "Activity"] as const).map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setDrawerTab(t)}
                        className={`pb-2.5 border-b-2 transition ${drawerTab === t
                          ? "border-[#C5A065] text-[#14243B]"
                          : "border-transparent text-slate-500 hover:text-slate-800"
                          }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  {drawerTab === "Profile" && (
                    <div className="mt-4 space-y-3 text-xs">
                      <div className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-slate-700">
                        <p>📞 {selectedMember.phone}</p>
                        <p>✉️ {selectedMember.email}</p>
                        <p>🏢 {selectedMember.department}</p>
                        <p>⚖️ {selectedMember.specialization}</p>
                      </div>
                    </div>
                  )}

                  {drawerTab === "Cases" && (
                    <div className="mt-4 space-y-2">
                      {selectedMemberCases.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setIsDetailModalOpen(false);
                            setSelectedCase(c);
                          }}
                          className="w-full rounded-xl border border-slate-200 bg-white/80 p-3 text-left transition hover:border-[#CA8E1F]"
                        >
                          <div className="text-xs font-bold text-[#14243B]">
                            {c.title}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {c.caseNumber} • {c.currentStatus}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}

                  {drawerTab === "Activity" && (
                    <div className="mt-4 rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-xs text-slate-600">
                      Active in {selectedMember.department}. Assigned to ongoing
                      client matters and documentation.
                    </div>
                  )}
                </div>
              </div>
            )
          }

      {assignToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-2xl border border-[#D99B26]/40 bg-[#14243B] px-4 py-3 text-xs font-semibold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-[#D99B26]" />
          <span>{assignToast}</span>
        </div>
      )}

      {/* Assign Employee Modal */}
      {isAssignOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#14243B]/20 p-4 backdrop-blur-xs"
          onClick={() => setIsAssignOpen(false)}
        >
          <form
            onSubmit={handleSubmitAssignment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-[#E6DFCE] bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#EFE9DA] pb-3.5">
              <div>
                <h2 className="text-lg font-bold text-[#14243B]">
                  Assign Employee
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Assign an employee to a team and designation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAssignOpen(false)}
                aria-label="Close assign employee modal"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-[#FAF7F0] hover:text-[#14243B]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            {/* Employee Dropdown */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                Employee <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={assignUserId}
                onChange={(e) => setAssignUserId(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
              >
                <option value="">
                  {assignEmployeesQuery.isLoading
                    ? "Loading employees..."
                    : "Select an employee"}
                </option>
                {(assignEmployeesQuery.data?.employees ?? []).map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.full_name} ({emp.email})
                  </option>
                ))}
              </select>
            </div>

            {/* Team Dropdown */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                Team <span className="text-rose-500">*</span>
              </label>
              <select
                required
                value={assignTeamId}
                onChange={(e) => setAssignTeamId(e.target.value)}
                className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
              >
                <option value="">
                  {assignTeamsQuery.isLoading
                    ? "Loading teams..."
                    : "Select a team"}
                </option>
                {(assignTeamsQuery.data?.teams ?? []).map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.team_name}
                  </option>
                ))}
              </select>
            </div>

            {/* Designation Dropdown or ID Input */}
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                Designation <span className="text-rose-500">*</span>
              </label>
              {(designationsQuery.data?.length ?? 0) > 0 ? (
                <select
                  required
                  value={assignDesignationId}
                  onChange={(e) => setAssignDesignationId(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
                >
                  <option value="">Select a designation</option>
                  {(designationsQuery.data ?? []).map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.designation_name || d.name || d.title || d.id}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={assignDesignationId}
                  onChange={(e) => setAssignDesignationId(e.target.value)}
                  placeholder={
                    designationsQuery.isLoading
                      ? "Loading designations..."
                      : "Enter Designation ID"
                  }
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] placeholder:text-slate-400 focus:border-[#B47B14] focus:outline-none"
                />
              )}
            </div>

            {/* Effective From & Effective To */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Effective From <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={assignEffectiveFrom}
                  onChange={(e) => setAssignEffectiveFrom(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Effective To
                </label>
                <input
                  type="date"
                  value={assignEffectiveTo}
                  min={assignEffectiveFrom || undefined}
                  onChange={(e) => setAssignEffectiveTo(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
                />
              </div>
            </div>

            {/* Status & Primary Assignment */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#14243B]">
                  Status
                </label>
                <select
                  value={assignStatus}
                  onChange={(e) => setAssignStatus(e.target.value)}
                  className="w-full rounded-xl border border-[#E2D9C5] bg-white px-3.5 py-2.5 text-sm text-[#14243B] focus:border-[#B47B14] focus:outline-none"
                >
                  <option value="active">Active</option>
                  <option value="transferred">Transferred</option>
                  <option value="ended">Ended</option>
                </select>
              </div>

              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#E2D9C5] bg-[#FAF7F0]/70 px-3.5 py-2.5 text-xs font-semibold text-[#14243B]">
                  <span>Primary Assignment</span>
                  <input
                    type="checkbox"
                    checked={assignIsPrimary}
                    onChange={(e) => setAssignIsPrimary(e.target.checked)}
                    className="h-4 w-4 rounded border-[#D8CEB8] accent-[#B47B14]"
                  />
                </label>
              </div>
            </div>

            {(assignValidationError ||
              assignMutation.isError ||
              assignEmployeesQuery.isError ||
              assignTeamsQuery.isError ||
              designationsQuery.isError) && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>
                  {assignValidationError ||
                    (assignMutation.error instanceof Error
                      ? assignMutation.error.message
                      : assignEmployeesQuery.error instanceof Error
                      ? assignEmployeesQuery.error.message
                      : assignTeamsQuery.error instanceof Error
                      ? assignTeamsQuery.error.message
                      : designationsQuery.error instanceof Error
                      ? designationsQuery.error.message
                      : "Failed to process assignment.")}
                </span>
              </div>
            )}

            <div className="flex justify-end gap-2.5 border-t border-[#EFE9DA] pt-4">
              <button
                type="button"
                onClick={() => setIsAssignOpen(false)}
                className="rounded-xl border border-[#D8CEB8] bg-white px-4 py-2 text-sm font-semibold text-[#14243B] hover:bg-[#FAF7F0]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={assignMutation.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#B47B14] to-[#D99B26] px-5 py-2 text-sm font-semibold text-white shadow-sm hover:brightness-105 disabled:opacity-60"
              >
                {assignMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                <span>
                  {assignMutation.isPending ? "Assigning..." : "Assign Employee"}
                </span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
      );
}
