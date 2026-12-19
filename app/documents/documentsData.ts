export type DocumentStatus = "Verified" | "Pending Review" | "Rejected";

export type DocumentCategory =
  | "Agreement"
  | "Identity & KYC"
  | "Property Document"
  | "Court & Evidence"
  | "Vakalatnama"
  | "Affidavit";

export interface ClientDocumentItem {
  id: string;
  fileName: string;
  clientName: string;
  category: DocumentCategory;
  receivedOn: string;
  fileSize: string;
  status: DocumentStatus;
  caseNumber?: string;
  caseTitle?: string;
}

export interface ClientFolderSummary {
  id: string;
  clientName: string;
  initials: string;
  documentCount: number;
  pendingCount: number;
  verifiedCount: number;
  updatedLabel: string;
  isRecent?: boolean;
  isThisMonth?: boolean;
  documents: ClientDocumentItem[];
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export const REFERENCE_CLIENT_FOLDERS: ClientFolderSummary[] = [
  {
    id: "folder-rs",
    clientName: "Rahul Sharma",
    initials: "RS",
    documentCount: 12,
    pendingCount: 2,
    verifiedCount: 10,
    updatedLabel: "Today, 10:45 AM",
    isRecent: true,
    isThisMonth: true,
    documents: [
      {
        id: "rs-1",
        fileName: "Agreement_To_Sale_Signed.pdf",
        clientName: "Rahul Sharma",
        category: "Agreement",
        receivedOn: "14 Dec 2026",
        fileSize: "2.1 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-2",
        fileName: "Aadhaar_Rahul_Sharma.jpg",
        clientName: "Rahul Sharma",
        category: "Identity & KYC",
        receivedOn: "13 Dec 2026",
        fileSize: "640 KB",
        status: "Verified",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-3",
        fileName: "Sale_Deed_Copy.pdf",
        clientName: "Rahul Sharma",
        category: "Property Document",
        receivedOn: "12 Dec 2026",
        fileSize: "3.4 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-4",
        fileName: "Property_Tax_Receipt.png",
        clientName: "Rahul Sharma",
        category: "Property Document",
        receivedOn: "11 Dec 2026",
        fileSize: "480 KB",
        status: "Rejected",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-5",
        fileName: "Leave_and_License_Agreement.docx",
        clientName: "Rahul Sharma",
        category: "Agreement",
        receivedOn: "10 Dec 2026",
        fileSize: "1.1 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-6",
        fileName: "RERA_Complaint_Draft.pdf",
        clientName: "Rahul Sharma",
        category: "Court & Evidence",
        receivedOn: "08 Dec 2026",
        fileSize: "1.8 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-7",
        fileName: "Signed_Vakalatnama_RS.pdf",
        clientName: "Rahul Sharma",
        category: "Vakalatnama",
        receivedOn: "06 Dec 2026",
        fileSize: "520 KB",
        status: "Pending Review",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
      {
        id: "rs-8",
        fileName: "Affidavit_Evidence_RS.pdf",
        clientName: "Rahul Sharma",
        category: "Affidavit",
        receivedOn: "04 Dec 2026",
        fileSize: "960 KB",
        status: "Pending Review",
        caseNumber: "CASE NO. 1234 / 2025",
        caseTitle: "Sharma Property Dispute",
      },
    ],
  },
  {
    id: "folder-pm",
    clientName: "Priya Mehta",
    initials: "PM",
    documentCount: 8,
    pendingCount: 1,
    verifiedCount: 7,
    updatedLabel: "14 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "pm-1",
        fileName: "Priya_Mehta_Affidavit.pdf",
        clientName: "Priya Mehta",
        category: "Affidavit",
        receivedOn: "14 Dec 2026",
        fileSize: "1.1 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1402 / 2025",
        caseTitle: "Mehta vs State",
      },
      {
        id: "pm-2",
        fileName: "Bank_Statement_Q3.pdf",
        clientName: "Priya Mehta",
        category: "Court & Evidence",
        receivedOn: "13 Dec 2026",
        fileSize: "1.8 MB",
        status: "Pending Review",
        caseNumber: "CASE NO. 1402 / 2025",
        caseTitle: "Mehta vs State",
      },
    ],
  },
  {
    id: "folder-ap",
    clientName: "Amit Patel",
    initials: "AP",
    documentCount: 10,
    pendingCount: 2,
    verifiedCount: 8,
    updatedLabel: "12 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ap-1",
        fileName: "Sale_Deed_Copy.pdf",
        clientName: "Amit Patel",
        category: "Property Document",
        receivedOn: "12 Dec 2026",
        fileSize: "3.2 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1518 / 2025",
        caseTitle: "Patel Commercial Suit",
      },
      {
        id: "ap-2",
        fileName: "Property_Tax_Receipt.png",
        clientName: "Amit Patel",
        category: "Property Document",
        receivedOn: "11 Dec 2026",
        fileSize: "520 KB",
        status: "Rejected",
        caseNumber: "CASE NO. 1518 / 2025",
        caseTitle: "Patel Commercial Suit",
      },
    ],
  },
  {
    id: "folder-ng",
    clientName: "Neha Gupta",
    initials: "NG",
    documentCount: 6,
    pendingCount: 0,
    verifiedCount: 6,
    updatedLabel: "10 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ng-1",
        fileName: "Leave_and_License_Agreement.docx",
        clientName: "Neha Gupta",
        category: "Agreement",
        receivedOn: "10 Dec 2026",
        fileSize: "1.4 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1609 / 2025",
        caseTitle: "Gupta Tenancy Matter",
      },
    ],
  },
  {
    id: "folder-vs",
    clientName: "Vikram Singh",
    initials: "VS",
    documentCount: 14,
    pendingCount: 3,
    verifiedCount: 11,
    updatedLabel: "08 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "vs-1",
        fileName: "RERA_Complaint_Draft.pdf",
        clientName: "Vikram Singh",
        category: "Court & Evidence",
        receivedOn: "08 Dec 2026",
        fileSize: "2.8 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1711 / 2025",
        caseTitle: "Singh vs Apex Builders",
      },
      {
        id: "vs-2",
        fileName: "Surety_Bond_Draft.pdf",
        clientName: "Vikram Singh",
        category: "Affidavit",
        receivedOn: "07 Dec 2026",
        fileSize: "760 KB",
        status: "Pending Review",
        caseNumber: "CASE NO. 1711 / 2025",
        caseTitle: "Singh vs Apex Builders",
      },
    ],
  },
  {
    id: "folder-ss",
    clientName: "Sneha Shah",
    initials: "SS",
    documentCount: 7,
    pendingCount: 1,
    verifiedCount: 6,
    updatedLabel: "05 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "ss-1",
        fileName: "Sneha_Shah_Petition.pdf",
        clientName: "Sneha Shah",
        category: "Court & Evidence",
        receivedOn: "05 Dec 2026",
        fileSize: "1.5 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1820 / 2025",
        caseTitle: "Shah Family Petition",
      },
    ],
  },
  {
    id: "folder-mk",
    clientName: "Manish Kulkarni",
    initials: "MK",
    documentCount: 9,
    pendingCount: 2,
    verifiedCount: 7,
    updatedLabel: "02 Dec 2026",
    isThisMonth: true,
    documents: [
      {
        id: "mk-1",
        fileName: "Kulkarni_Service_Contract.pdf",
        clientName: "Manish Kulkarni",
        category: "Agreement",
        receivedOn: "02 Dec 2026",
        fileSize: "2.0 MB",
        status: "Verified",
        caseNumber: "CASE NO. 1905 / 2025",
        caseTitle: "Kulkarni Logistics Contract",
      },
    ],
  },
  {
    id: "folder-dp",
    clientName: "Deepak Patil",
    initials: "DP",
    documentCount: 11,
    pendingCount: 1,
    verifiedCount: 10,
    updatedLabel: "29 Nov 2026",
    isThisMonth: false,
    documents: [
      {
        id: "dp-1",
        fileName: "Deepak_Patil_Title_Report.pdf",
        clientName: "Deepak Patil",
        category: "Property Document",
        receivedOn: "29 Nov 2026",
        fileSize: "4.1 MB",
        status: "Verified",
        caseNumber: "CASE NO. 2012 / 2025",
        caseTitle: "Patil Land Title Verification",
      },
    ],
  },
  {
    id: "folder-sp",
    clientName: "Sonal Prakash",
    initials: "SP",
    documentCount: 5,
    pendingCount: 0,
    verifiedCount: 5,
    updatedLabel: "27 Nov 2026",
    isThisMonth: false,
    documents: [
      {
        id: "sp-1",
        fileName: "Sonal_Prakash_POA.pdf",
        clientName: "Sonal Prakash",
        category: "Vakalatnama",
        receivedOn: "27 Nov 2026",
        fileSize: "890 KB",
        status: "Verified",
        caseNumber: "CASE NO. 2104 / 2025",
        caseTitle: "Prakash Advisory",
      },
    ],
  },
];
