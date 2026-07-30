export type ProjectStatus = "active" | "completed" | "on_hold";

export type SettlementStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "rejected"
  | "paid";

export interface ProjectResponse {
  id: string;
  name: string;
  code: string;
  location: string;
  status: ProjectStatus;
  contractValue: number;
  settledToDate: number;
  pendingAmount: number;
  projectManager: string;
  startDate: string;
}

export interface SettlementResponse {
  id: string;
  referenceNumber: string;
  projectId: string;
  projectName: string;
  amount: number;
  status: SettlementStatus;
  description: string;
  submittedAt?: string;
  reviewedAt?: string;
  paidAt?: string;
  dueDate?: string;
  documentsCount: number;
  notes?: string;
}

export interface DashboardStatsResponse {
  pendingSettlements: number;
  totalDisbursed: number;
  activeProjects: number;
  awaitingPayment: number;
  recentPaymentsCount: number;
}

export interface ActivityResponse {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
  type: "settlement" | "payment" | "document";
}

export interface CreateSettlementBody {
  projectId: string;
  amount: number;
  description: string;
  invoiceNumber?: string;
  periodStart?: string;
  periodEnd?: string;
}
