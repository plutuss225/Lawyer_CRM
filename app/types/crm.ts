export type CaseType =
  | "Civil"
  | "Criminal"
  | "Family"
  | "Corporate"
  | "Property"
  | "Writ / Constitutional"
  | "Labour";

export type CaseStatus =
  | "Active"
  | "Pending Filing"
  | "Hearing Scheduled"
  | "Judgment Reserved"
  | "Closed";

export interface Advocate {
  id: string;
  name: string;
  role: string;
  specialization: string;
  email: string;
  phone: string;
  barCouncilId: string;
  initials: string;
}

export interface LegalDocument {
  id: string;
  name: string;
  category:
    | "Vakalatnama"
    | "Plaint / Petition"
    | "Affidavit"
    | "Evidence / Exhibit"
    | "FIR / Charge Sheet"
    | "Court Order"
    | "Contract / Agreement"
    | "Other";
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  caseId: string;
  caseTitle: string;
  clientName: string;
  status: "Verified" | "Pending" | "Required";
}

export interface HearingRecord {
  id: string;
  date: string;
  time: string;
  court: string;
  whatHappened: string;
  nextHearingDate: string;
  requiredDocuments: string[];
  status: "Completed" | "Upcoming" | "Adjourned";
}

export interface LegalAct {
  id: string;
  shortName: string;
  fullName: string;
  sections: string[];
  category: string;
  description: string;
}

export interface CaseRecord {
  id: string;
  caseNumber: string;
  title: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  caseType: CaseType;
  currentStatus: CaseStatus;
  assignedAdvocateId: string;
  acts: string[];
  court: string;
  filingDate: string;
  nextHearingDate: string;
  feeAmount: number;
  paidAmount: number;
  hearings: HearingRecord[];
  documents: LegalDocument[];
}

export type NavTab =
  | "dashboard"
  | "clients"
  | "cases"
  | "hearings"
  | "advocates"
  | "documents"
  | "acts";
