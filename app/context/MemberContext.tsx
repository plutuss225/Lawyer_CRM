"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { usePathname } from "next/navigation";
import {
  INITIAL_ACTIVITIES,
  INITIAL_ASSIGNED_DOCUMENTS,
  INITIAL_CLIENT_FEEDBACK,
  INITIAL_COURT_DRAFTS,
  INITIAL_COURT_FILINGS,
  INITIAL_EMPLOYEE_EXPENSES,
  INITIAL_EMPLOYEES,
  INITIAL_FINANCE_TRANSACTIONS,
  INITIAL_MEMBER_TASKS,
  INITIAL_NOTIFICATIONS,
} from "../data/memberDashboardData";
import {
  AssignedDocumentItem,
  ClientFeedbackItem,
  CourtDraftItem,
  CourtFilingItem,
  EmployeeExpenseCategory,
  EmployeeExpenseItem,
  EmployeeProfile,
  FinanceTransactionItem,
  FinancialClearanceStatus,
  MemberActivityItem,
  MemberNotificationItem,
  MemberPermission,
  MemberTaskItem,
  QuotationStatus,
  TeamId,
} from "../types/memberDashboard";

interface MemberContextValue {
  employees: EmployeeProfile[];
  currentEmployee: EmployeeProfile;
  setCurrentEmployeeId: (employeeId: string) => void;
  activeTeam: TeamId;
  setActiveTeam: (team: TeamId) => void;
  monitoredEmployeeId: string | "all";
  setMonitoredEmployeeId: (id: string | "all") => void;
  documents: AssignedDocumentItem[];
  tasks: MemberTaskItem[];
  feedbacks: ClientFeedbackItem[];
  activities: MemberActivityItem[];
  notifications: MemberNotificationItem[];
  financeTransactions: FinanceTransactionItem[];
  courtFilings: CourtFilingItem[];
  courtDrafts: CourtDraftItem[];
  employeeExpenses: EmployeeExpenseItem[];
  hasPermission: (permission: MemberPermission) => boolean;
  createDraft: (docId: string, notes?: string) => void;
  uploadRevisedDraft: (docId: string, note: string) => void;
  submitForApproval: (docId: string) => void;
  assignTaskToIntern: (
    title: string,
    documentId: string,
    internId: string,
    dueDate: string
  ) => void;
  toggleTaskStatus: (taskId: string) => void;
  resolveFeedback: (feedbackId: string) => void;
  assignDocumentToMember: (input: {
    clientName: string;
    documentTitle: string;
    category: string;
    memberId: string;
    deadline: string;
  }) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  prepareQuotation: (
    docId: string,
    amount: number,
    status: QuotationStatus,
    remarks?: string
  ) => void;
  recordPayment: (
    docId: string,
    amount: number,
    method: string,
    reference: string
  ) => void;
  verifyPayment: (docId: string) => void;
  updateFinancialClearance: (
    docId: string,
    decision: FinancialClearanceStatus,
    remarks?: string
  ) => void;
  generateInvoice: (docId: string) => string | null;
  sendPaymentReminder: (docId: string) => void;
  updateCourtFilingStatus: (
    filingId: string,
    status: CourtFilingItem["status"]
  ) => void;
  submitCourtDraft: (
    caseId: string,
    caseNumber: string,
    draftName: string
  ) => void;
  reviewCourtDraft: (
    draftId: string,
    decision: "Approved" | "Changes Requested",
    remarks?: string
  ) => void;
  reviseCourtDraft: (draftId: string, note?: string) => void;
  logCourtActivity: (action: string, target: string) => void;
  startTaskWork: (taskId: string) => void;
  uploadTaskFile: (taskId: string, fileName: string) => void;
  addTaskComment: (
    taskId: string,
    message: string,
    type?: "update" | "clarification" | "reassignment"
  ) => void;
  toggleTaskChecklist: (taskId: string, checklistId: string) => void;
  submitTaskForReview: (taskId: string) => void;
  requestTaskClarification: (taskId: string, question: string) => void;
  requestTaskReassignment: (taskId: string, reason: string) => void;
  submitEmployeeExpense: (input: {
    clientName: string;
    documentOrCaseRef: string;
    category: EmployeeExpenseCategory;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    receiptRef?: string;
    receiptFileName?: string;
    receiptPreviewUrl?: string;
    notes?: string;
  }) => void;
  reviewEmployeeExpense: (
    expenseId: string,
    decision: "Approved" | "Rejected",
    remarks?: string
  ) => void;
}

const MemberContext = createContext<MemberContextValue | null>(null);

const STORAGE_KEY = "legaldesk_employee_id";
const EMPLOYEE_CHANGE_EVENT = "legaldesk-employee-change";

function subscribeEmployeeStore(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EMPLOYEE_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EMPLOYEE_CHANGE_EVENT, callback);
  };
}

function getEmployeeSnapshot(): string {
  try {
    const savedId = window.localStorage.getItem(STORAGE_KEY);
    if (savedId && INITIAL_EMPLOYEES.some((e) => e.id === savedId)) {
      return savedId;
    }
  } catch {
    // Ignore storage access errors
  }
  return "emp-admin";
}

function getServerEmployeeSnapshot(): string {
  return "emp-admin";
}

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [employees] = useState<EmployeeProfile[]>(INITIAL_EMPLOYEES);
  const currentEmployeeId = useSyncExternalStore(
    subscribeEmployeeStore,
    getEmployeeSnapshot,
    getServerEmployeeSnapshot
  );
  const [teamOverrides, setTeamOverrides] = useState<Record<string, TeamId>>(
    {}
  );
  const [monitoredEmployeeId, setMonitoredEmployeeId] = useState<
    string | "all"
  >("all");

  const [documents, setDocuments] = useState<AssignedDocumentItem[]>(
    INITIAL_ASSIGNED_DOCUMENTS
  );
  const [tasks, setTasks] = useState<MemberTaskItem[]>(INITIAL_MEMBER_TASKS);
  const [feedbacks, setFeedbacks] = useState<ClientFeedbackItem[]>(
    INITIAL_CLIENT_FEEDBACK
  );
  const [activities, setActivities] =
    useState<MemberActivityItem[]>(INITIAL_ACTIVITIES);
  const [notifications, setNotifications] = useState<MemberNotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [financeTransactions, setFinanceTransactions] = useState<
    FinanceTransactionItem[]
  >(INITIAL_FINANCE_TRANSACTIONS);
  const [courtFilings, setCourtFilings] = useState<CourtFilingItem[]>(
    INITIAL_COURT_FILINGS
  );
  const [courtDrafts, setCourtDrafts] = useState<CourtDraftItem[]>(
    INITIAL_COURT_DRAFTS
  );
  const [employeeExpenses, setEmployeeExpenses] = useState<
    EmployeeExpenseItem[]
  >(INITIAL_EMPLOYEE_EXPENSES);

  const routeEmployeeId = useMemo(() => {
    if (!pathname?.startsWith("/employee/")) return null;
    try {
      return decodeURIComponent(pathname.split("/")[2] || "");
    } catch {
      return null;
    }
  }, [pathname]);

  const currentEmployee = useMemo(() => {
    const targetId =
      routeEmployeeId && employees.some((e) => e.id === routeEmployeeId)
        ? routeEmployeeId
        : currentEmployeeId;
    return employees.find((e) => e.id === targetId) ?? employees[0];
  }, [employees, routeEmployeeId, currentEmployeeId]);

  const activeTeam: TeamId =
    teamOverrides[currentEmployee.id] ?? currentEmployee.primaryTeam;

  const setCurrentEmployeeId = (employeeId: string) => {
    const target = employees.find((e) => e.id === employeeId);
    if (!target) return;
    setMonitoredEmployeeId(target.isAdmin ? "all" : target.id);
    try {
      window.localStorage.setItem(STORAGE_KEY, target.id);
      window.dispatchEvent(new Event(EMPLOYEE_CHANGE_EVENT));
    } catch {
      // Ignore storage access errors
    }
  };

  const setActiveTeam = (team: TeamId) => {
    if (currentEmployee.isAdmin || currentEmployee.teams.includes(team)) {
      setTeamOverrides((prev) => ({
        ...prev,
        [currentEmployee.id]: team,
      }));
    }
  };

  const hasPermission = (permission: MemberPermission) =>
    currentEmployee.isAdmin || currentEmployee.permissions.includes(permission);

  const pushActivity = (
    employeeId: string,
    actorName: string,
    action: string,
    target: string,
    team: TeamId
  ) => {
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        employeeId,
        actorName,
        action,
        target,
        team,
        timestamp: "Just now",
      },
      ...prev,
    ]);
  };

  const createDraft = (docId: string, notes?: string) => {
    if (!hasPermission("create_draft")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            status: "Draft in Progress",
            approvalStage: "Drafting",
            updatedAt: "Just now",
            draftNotes: notes?.trim() || d.draftNotes || "Draft initiated.",
          }
          : d
      )
    );
    pushActivity(
      doc.assignedToId,
      currentEmployee.name,
      "started draft for",
      `${doc.category} — ${doc.clientName}`,
      doc.team
    );
  };

  const uploadRevisedDraft = (docId: string, note: string) => {
    if (!hasPermission("upload_revised_draft")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            status: "Draft in Progress",
            updatedAt: "Just now",
            draftNotes: note.trim() || "Revised draft uploaded.",
          }
          : d
      )
    );
    pushActivity(
      doc.assignedToId,
      currentEmployee.name,
      "uploaded revised draft for",
      `${doc.category} — ${doc.clientName}`,
      doc.team
    );
  };

  const submitForApproval = (docId: string) => {
    if (!hasPermission("submit_for_approval")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            status: "Pending Approval",
            approvalStage: "Internal Review",
            updatedAt: "Just now",
          }
          : d
      )
    );
    pushActivity(
      doc.assignedToId,
      currentEmployee.name,
      "submitted for approval",
      `${doc.category} — ${doc.clientName}`,
      doc.team
    );
  };

  const assignTaskToIntern = (
    title: string,
    documentId: string,
    internId: string,
    dueDate: string
  ) => {
    if (!hasPermission("assign_intern_task")) return;
    const doc = documents.find((d) => d.id === documentId);
    const intern = employees.find((e) => e.id === internId);
    if (!doc || !intern || !title.trim()) return;

    const newTask: MemberTaskItem = {
      id: `tsk-${Date.now()}`,
      title: title.trim(),
      documentId: doc.id,
      clientName: doc.clientName,
      assignedToId: doc.assignedToId,
      delegatedToInternId: intern.id,
      team: doc.team,
      dueDate: dueDate || doc.deadline,
      priority: "Medium",
      status: "Pending",
    };

    setTasks((prev) => [newTask, ...prev]);
    pushActivity(
      doc.assignedToId,
      currentEmployee.name,
      `assigned task to ${intern.name}`,
      `${doc.category} — ${doc.clientName}`,
      doc.team
    );
  };

  const toggleTaskStatus = (taskId: string) => {
    if (!hasPermission("complete_task")) return;
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        const nextStatus =
          t.status === "Completed" ? "In Progress" : "Completed";
        return { ...t, status: nextStatus };
      })
    );
  };

  const resolveFeedback = (feedbackId: string) => {
    if (!hasPermission("upload_revised_draft")) return;
    setFeedbacks((prev) =>
      prev.map((f) => (f.id === feedbackId ? { ...f, resolved: true } : f))
    );
  };

  const assignDocumentToMember = (input: {
    clientName: string;
    documentTitle: string;
    category: string;
    memberId: string;
    deadline: string;
  }) => {
    if (!hasPermission("monitor_all_members")) return;
    const targetMember = employees.find((e) => e.id === input.memberId);
    if (!targetMember) return;

    const newDoc: AssignedDocumentItem = {
      id: `cd-${Date.now()}`,
      clientName: input.clientName.trim(),
      documentTitle: input.documentTitle.trim(),
      category: input.category,
      caseNumber: `CNV-2026-${Math.floor(130 + Math.random() * 800)}`,
      assignedToId: targetMember.id,
      assignedBy: currentEmployee.name,
      team: "conveyancing",
      status: "Assigned",
      deadline: input.deadline || "2027-01-08",
      updatedAt: "Just now",
      quotationAmount: 15000,
      paymentStatus: "Pending",
      approvalStage: "Drafting",
    };

    setDocuments((prev) => [newDoc, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: targetMember.id,
        title: "New Document Assigned",
        message: `${currentEmployee.name} assigned "${newDoc.documentTitle}" (${newDoc.clientName}) to you.`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      targetMember.id,
      currentEmployee.name,
      `assigned document to ${targetMember.name}`,
      `${newDoc.category} — ${newDoc.clientName}`,
      "conveyancing"
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) =>
      prev.map((n) =>
        n.employeeId === currentEmployee.id ? { ...n, read: true } : n
      )
    );
  };

  const prepareQuotation = (
    docId: string,
    amount: number,
    status: QuotationStatus,
    remarks?: string
  ) => {
    if (!hasPermission("manage_quotations")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            quotationAmount: amount,
            quotationStatus: status,
            financialRemarks: remarks?.trim() || d.financialRemarks,
            updatedAt: "Just now",
          }
          : d
      )
    );
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      `updated quotation (${status}) for`,
      `${doc.clientName} — ${doc.caseNumber}`,
      "accounts-admin"
    );
  };

  const recordPayment = (
    docId: string,
    amount: number,
    method: string,
    reference: string
  ) => {
    if (!hasPermission("manage_quotations")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc || amount <= 0) return;

    const totalExpected = doc.quotationAmount || amount;
    const newReceived = (doc.amountReceived || 0) + amount;
    const nextPaymentStatus =
      newReceived >= totalExpected ? ("Paid" as const) : ("Partial" as const);

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            amountReceived: newReceived,
            paymentStatus: nextPaymentStatus,
            paymentMethod: method,
            transactionReference: reference.trim() || `TXN${Date.now()}`,
            paymentVerified: false,
            updatedAt: "Just now",
          }
          : d
      )
    );

    setFinanceTransactions((prev) => [
      {
        id: `ftx-${Date.now()}`,
        clientName: doc.clientName,
        documentId: doc.id,
        documentRef: doc.caseNumber,
        amount,
        paymentDate: "Today",
        paymentStatus: "Pending",
        paymentMethod: method,
        transactionRef: reference.trim() || `TXN${Date.now()}`,
      },
      ...prev,
    ]);

    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "recorded payment for",
      `${doc.clientName} (${doc.caseNumber})`,
      "accounts-admin"
    );
  };

  const verifyPayment = (docId: string) => {
    if (!hasPermission("verify_payment")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            paymentVerified: true,
            updatedAt: "Just now",
          }
          : d
      )
    );

    setFinanceTransactions((prev) =>
      prev.map((tx) =>
        tx.documentId === docId ? { ...tx, paymentStatus: "Verified" } : tx
      )
    );

    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "verified payment for",
      `${doc.clientName} (${doc.caseNumber})`,
      "accounts-admin"
    );
  };

  const updateFinancialClearance = (
    docId: string,
    decision: FinancialClearanceStatus,
    remarks?: string
  ) => {
    if (!hasPermission("approve_financial_clearance")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
            ...d,
            financialClearance: decision,
            financialRemarks: remarks?.trim() || d.financialRemarks,
            status:
              decision === "Approved" && d.status === "Pending Quotation"
                ? "Assigned"
                : d.status,
            updatedAt: "Just now",
          }
          : d
      )
    );

    if (decision === "Approved") {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          employeeId: doc.assignedToId,
          title: "Financial Clearance Granted",
          message: `Finance cleared ${doc.documentTitle} (${doc.clientName}). You may start drafting.`,
          time: "Just now",
          read: false,
        },
        ...prev,
      ]);
    }

    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      `marked financial clearance as ${decision} for`,
      `${doc.clientName} (${doc.caseNumber})`,
      "accounts-admin"
    );
  };

  const generateInvoice = (docId: string) => {
    if (!hasPermission("generate_invoice")) return null;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return null;

    const inv =
      doc.invoiceNumber ||
      `INV-2026-${Math.floor(100 + Math.random() * 899)}`;

    setDocuments((prev) =>
      prev.map((d) =>
        d.id === docId ? { ...d, invoiceNumber: inv, updatedAt: "Just now" } : d
      )
    );

    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      `generated invoice ${inv} for`,
      `${doc.clientName} (${doc.caseNumber})`,
      "accounts-admin"
    );
    return inv;
  };

  const sendPaymentReminder = (docId: string) => {
    if (!hasPermission("send_payment_reminder")) return;
    const doc = documents.find((d) => d.id === docId);
    if (!doc) return;

    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "sent payment reminder to",
      `${doc.clientName} (${doc.caseNumber})`,
      "accounts-admin"
    );
  };

  const updateCourtFilingStatus = (
    filingId: string,
    status: CourtFilingItem["status"]
  ) => {
    if (!hasPermission("upload_court_document")) return;
    const filing = courtFilings.find((f) => f.id === filingId);
    if (!filing) return;

    setCourtFilings((prev) =>
      prev.map((f) => (f.id === filingId ? { ...f, status } : f))
    );
    pushActivity(
      filing.assignedToId,
      currentEmployee.name,
      `updated court filing (${status}) for`,
      `${filing.caseNumber} — ${filing.documentType}`,
      "court"
    );
  };

  const submitCourtDraft = (
    caseId: string,
    caseNumber: string,
    draftName: string
  ) => {
    if (!hasPermission("submit_for_approval")) return;
    const newDraft: CourtDraftItem = {
      id: `cdraft-${Date.now()}`,
      caseId,
      caseNumber,
      draftName: draftName.trim() || `${caseNumber}_Draft.pdf`,
      submittedDate: "Just now",
      submittedById: currentEmployee.id,
      reviewingSenior: "Vrushabh Gaikwad",
      approvalStatus: "Pending Approval",
    };
    setCourtDrafts((prev) => [newDraft, ...prev]);
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "submitted court draft for senior approval:",
      `${newDraft.draftName} (${caseNumber})`,
      "court"
    );
  };

  const reviewCourtDraft = (
    draftId: string,
    decision: "Approved" | "Changes Requested",
    remarks?: string
  ) => {
    if (!hasPermission("approve_legal_draft")) return;
    const draft = courtDrafts.find((d) => d.id === draftId);
    if (!draft) return;

    setCourtDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ? {
            ...d,
            approvalStatus: decision,
            correctionRemarks: remarks?.trim() || d.correctionRemarks,
          }
          : d
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: draft.submittedById,
        title: `Draft ${decision}`,
        message: `${currentEmployee.name} marked ${draft.draftName} (${draft.caseNumber}) as ${decision}.`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      draft.submittedById,
      currentEmployee.name,
      `marked draft as ${decision}:`,
      `${draft.draftName} (${draft.caseNumber})`,
      "court"
    );
  };

  const reviseCourtDraft = (draftId: string, note?: string) => {
    if (!hasPermission("upload_revised_draft")) return;
    const draft = courtDrafts.find((d) => d.id === draftId);
    if (!draft) return;

    setCourtDrafts((prev) =>
      prev.map((d) =>
        d.id === draftId
          ? {
            ...d,
            approvalStatus: "Pending Approval",
            submittedDate: "Just now",
            correctionRemarks: note?.trim() || d.correctionRemarks,
          }
          : d
      )
    );
    pushActivity(
      draft.submittedById,
      currentEmployee.name,
      "uploaded revised draft for approval:",
      `${draft.draftName} (${draft.caseNumber})`,
      "court"
    );
  };

  const logCourtActivity = (action: string, target: string) => {
    pushActivity(currentEmployee.id, currentEmployee.name, action, target, "court");
  };

  const startTaskWork = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: "In Progress" } : t
      )
    );
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "started work on task:",
      task.title,
      task.team
    );
  };

  const uploadTaskFile = (taskId: string, fileName: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !fileName.trim()) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
            ...t,
            uploadedFiles: [
              ...(t.uploadedFiles || []),
              {
                id: `tf-${Date.now()}`,
                fileName: fileName.trim(),
                uploadedAt: "Just now",
                uploadedBy: currentEmployee.name,
              },
            ],
          }
          : t
      )
    );
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      `uploaded ${fileName.trim()} to task:`,
      task.title,
      task.team
    );
  };

  const addTaskComment = (
    taskId: string,
    message: string,
    type: "update" | "clarification" | "reassignment" = "update"
  ) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !message.trim()) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
            ...t,
            comments: [
              ...(t.comments || []),
              {
                id: `tc-${Date.now()}`,
                author: currentEmployee.name,
                message: message.trim(),
                timestamp: "Just now",
                type,
              },
            ],
          }
          : t
      )
    );
  };

  const toggleTaskChecklist = (taskId: string, checklistId: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          checklist: (t.checklist || []).map((item) =>
            item.id === checklistId
              ? { ...item, completed: !item.completed }
              : item
          ),
        };
      })
    );
  };

  const submitTaskForReview = (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, status: "In Review" } : t
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: "emp-admin",
        title: "Task Submitted for Review",
        message: `${currentEmployee.name} submitted "${task.title}" for review.`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "submitted task for review:",
      task.title,
      task.team
    );
  };

  const requestTaskClarification = (taskId: string, question: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !question.trim()) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
            ...t,
            status: "Clarification Requested",
            comments: [
              ...(t.comments || []),
              {
                id: `tc-${Date.now()}`,
                author: currentEmployee.name,
                message: question.trim(),
                timestamp: "Just now",
                type: "clarification",
              },
            ],
          }
          : t
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: "emp-admin",
        title: "Clarification Requested",
        message: `${currentEmployee.name} asked on "${task.title}": ${question.trim()}`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "requested clarification on task:",
      task.title,
      task.team
    );
  };

  const requestTaskReassignment = (taskId: string, reason: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task || !reason.trim()) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
            ...t,
            status: "Reassignment Requested",
            reassignmentReason: reason.trim(),
            comments: [
              ...(t.comments || []),
              {
                id: `tc-${Date.now()}`,
                author: currentEmployee.name,
                message: `Reassignment requested: ${reason.trim()}`,
                timestamp: "Just now",
                type: "reassignment",
              },
            ],
          }
          : t
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: "emp-admin",
        title: "Reassignment Requested",
        message: `${currentEmployee.name} requested transfer for "${task.title}": ${reason.trim()}`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      "requested reassignment for task:",
      task.title,
      task.team
    );
  };

  const submitEmployeeExpense = (input: {
    clientName: string;
    documentOrCaseRef: string;
    category: EmployeeExpenseCategory;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    receiptRef?: string;
    receiptFileName?: string;
    receiptPreviewUrl?: string;
    notes?: string;
  }) => {
    if (!input.clientName.trim() || input.amount <= 0) return;

    const newExpense: EmployeeExpenseItem = {
      id: `exp-${Date.now()}`,
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      team: activeTeam,
      clientName: input.clientName.trim(),
      documentOrCaseRef: input.documentOrCaseRef.trim() || "General Matter",
      category: input.category,
      amount: input.amount,
      paymentDate: input.paymentDate || "2026-12-30",
      paymentMethod: input.paymentMethod,
      receiptRef: input.receiptRef?.trim() || undefined,
      receiptFileName: input.receiptFileName?.trim() || undefined,
      receiptPreviewUrl: input.receiptPreviewUrl || undefined,
      notes: input.notes?.trim() || undefined,
      status: "Pending",
    };

    setEmployeeExpenses((prev) => [newExpense, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: "emp-shilpa",
        title: `New ${input.category} Expense Claim`,
        message: `${currentEmployee.name} submitted ₹${input.amount.toLocaleString("en-IN")} (${input.clientName}).`,
        time: "Just now",
        read: false,
      },
      {
        id: `notif-adm-${Date.now()}`,
        employeeId: "emp-admin",
        title: `New ${input.category} Expense Claim`,
        message: `${currentEmployee.name} submitted ₹${input.amount.toLocaleString("en-IN")} (${input.clientName}).`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      currentEmployee.id,
      currentEmployee.name,
      `submitted ${input.category} expense (₹${input.amount.toLocaleString("en-IN")}) for`,
      input.clientName.trim(),
      activeTeam
    );
  };

  const reviewEmployeeExpense = (
    expenseId: string,
    decision: "Approved" | "Rejected",
    remarks?: string
  ) => {
    const canReview =
      currentEmployee.isAdmin ||
      currentEmployee.teams.includes("accounts-admin");
    if (!canReview) return;

    const target = employeeExpenses.find((e) => e.id === expenseId);
    if (!target) return;

    setEmployeeExpenses((prev) =>
      prev.map((e) =>
        e.id === expenseId
          ? {
            ...e,
            status: decision,
            reviewedBy: currentEmployee.name,
            reviewRemarks: remarks?.trim() || e.reviewRemarks,
          }
          : e
      )
    );
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        employeeId: target.employeeId,
        title: `Expense ${decision}`,
        message: `${currentEmployee.name} ${decision.toLowerCase()} your ₹${target.amount.toLocaleString("en-IN")} ${target.category} claim.`,
        time: "Just now",
        read: false,
      },
      ...prev,
    ]);
    pushActivity(
      target.employeeId,
      currentEmployee.name,
      `${decision.toLowerCase()} ${target.category} expense for`,
      `${target.employeeName} (${target.clientName})`,
      "accounts-admin"
    );
  };

  return (
    <MemberContext.Provider
      value={{
        employees,
        currentEmployee,
        setCurrentEmployeeId,
        activeTeam,
        setActiveTeam,
        monitoredEmployeeId,
        setMonitoredEmployeeId,
        documents,
        tasks,
        feedbacks,
        activities,
        notifications,
        financeTransactions,
        courtFilings,
        courtDrafts,
        employeeExpenses,
        hasPermission,
        createDraft,
        uploadRevisedDraft,
        submitForApproval,
        assignTaskToIntern,
        toggleTaskStatus,
        resolveFeedback,
        assignDocumentToMember,
        markNotificationRead,
        markAllNotificationsRead,
        prepareQuotation,
        recordPayment,
        verifyPayment,
        updateFinancialClearance,
        generateInvoice,
        sendPaymentReminder,
        updateCourtFilingStatus,
        submitCourtDraft,
        reviewCourtDraft,
        reviseCourtDraft,
        logCourtActivity,
        startTaskWork,
        uploadTaskFile,
        addTaskComment,
        toggleTaskChecklist,
        submitTaskForReview,
        requestTaskClarification,
        requestTaskReassignment,
        submitEmployeeExpense,
        reviewEmployeeExpense,
      }}
    >
      {children}
    </MemberContext.Provider>
  );
}

export function useMember() {
  const ctx = useContext(MemberContext);
  if (!ctx) throw new Error("useMember must be used inside MemberProvider");
  return ctx;
}
