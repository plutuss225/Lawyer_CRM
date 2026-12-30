export type TeamId =
  | "conveyancing"
  | "registration"
  | "court"
  | "intern"
  | "accounts-admin"
  | "office-execution";

export type MemberPermission =
  | "view_documents"
  | "create_draft"
  | "upload_revised_draft"
  | "assign_intern_task"
  | "submit_for_approval"
  | "manage_quotations"
  | "complete_task"
  | "monitor_all_members"
  | "verify_payment"
  | "approve_financial_clearance"
  | "generate_invoice"
  | "send_payment_reminder"
  | "update_case_status"
  | "schedule_hearing"
  | "upload_court_document"
  | "approve_legal_draft"
  | "reassign_cases";

export type QuotationStatus =
  | "Pending Request"
  | "In Progress"
  | "Finalized"
  | "Revised"
  | "Accepted"
  | "Rejected";

export type FinancialClearanceStatus =
  | "Pending"
  | "Approved"
  | "Hold"
  | "Rejected";

export type ConveyancingDocStatus =
  | "Assigned"
  | "Draft in Progress"
  | "Pending Quotation"
  | "Pending Approval"
  | "Correction Requested"
  | "Completed";

export interface TeamDefinition {
  id: TeamId;
  name: string;
  shortName: string;
  description: string;
  permittedModules: string[];
}

export interface EmployeeProfile {
  id: string;
  name: string;
  designation: string;
  email: string;
  initials: string;
  teams: TeamId[];
  primaryTeam: TeamId;
  isAdmin: boolean;
  permissions: MemberPermission[];
}

export interface AssignedDocumentItem {
  id: string;
  clientName: string;
  documentTitle: string;
  category: string;
  caseNumber: string;
  assignedToId: string;
  assignedBy: string;
  team: TeamId;
  status: ConveyancingDocStatus;
  deadline: string;
  updatedAt: string;
  quotationAmount?: number;
  quotationStatus?: QuotationStatus;
  quotationRequestedDate?: string;
  amountReceived?: number;
  paymentStatus?: "Paid" | "Partial" | "Pending";
  paymentMethod?: string;
  transactionReference?: string;
  paymentVerified?: boolean;
  financialClearance?: FinancialClearanceStatus;
  financialRemarks?: string;
  invoiceNumber?: string;
  approvalStage?: "Drafting" | "Internal Review" | "Client Approval" | "Approved";
  draftNotes?: string;
}

export interface FinanceTransactionItem {
  id: string;
  clientName: string;
  documentId: string;
  documentRef: string;
  amount: number;
  paymentDate: string;
  paymentStatus: "Verified" | "Partial" | "Pending";
  paymentMethod: string;
  transactionRef: string;
}

export interface CourtFilingItem {
  id: string;
  caseId: string;
  caseNumber: string;
  caseTitle: string;
  documentType: string;
  filingDeadline: string;
  assignedToId: string;
  status: "Pending Filing" | "Draft Ready" | "Filed";
}

export interface CourtDraftItem {
  id: string;
  caseId: string;
  caseNumber: string;
  draftName: string;
  submittedDate: string;
  submittedById: string;
  reviewingSenior: string;
  approvalStatus:
    | "Draft Preparation"
    | "Pending Approval"
    | "Changes Requested"
    | "Approved";
  correctionRemarks?: string;
}

export type TaskWorkflowStatus =
  | "Pending"
  | "In Progress"
  | "In Review"
  | "Clarification Requested"
  | "Reassignment Requested"
  | "Completed";

export interface TaskChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface TaskUploadedFile {
  id: string;
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface TaskCommentItem {
  id: string;
  author: string;
  message: string;
  timestamp: string;
  type?: "update" | "clarification" | "reassignment";
}

export interface MemberTaskItem {
  id: string;
  title: string;
  description?: string;
  documentId: string;
  clientName: string;
  assignedToId: string;
  assignedBy?: string;
  reviewerName?: string;
  delegatedToInternId?: string;
  team: TeamId;
  dueDate: string;
  priority: "High" | "Medium" | "Low";
  status: TaskWorkflowStatus;
  checklist?: TaskChecklistItem[];
  uploadedFiles?: TaskUploadedFile[];
  comments?: TaskCommentItem[];
  reassignmentReason?: string;
}

export type EmployeeExpenseCategory =
  | "Stamp Duty"
  | "Registration Fee"
  | "Court Fee"
  | "Notarization"
  | "Travel & Field"
  | "Other";

export type EmployeeExpenseStatus = "Pending" | "Approved" | "Rejected";

export interface EmployeeExpenseItem {
  id: string;
  employeeId: string;
  employeeName: string;
  team: TeamId;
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
  status: EmployeeExpenseStatus;
  reviewedBy?: string;
  reviewRemarks?: string;
}

export interface ClientFeedbackItem {
  id: string;
  clientName: string;
  documentTitle: string;
  assignedToId: string;
  team: TeamId;
  comment: string;
  requestedAt: string;
  resolved: boolean;
}

export interface MemberActivityItem {
  id: string;
  employeeId: string;
  actorName: string;
  action: string;
  target: string;
  team: TeamId;
  timestamp: string;
}

export interface MemberNotificationItem {
  id: string;
  employeeId: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
}
