import type { IProjectDocument } from "../models/Project.model.js";
import type { ISettlementDocument } from "../models/Settlement.model.js";
import type {
  ActivityResponse,
  ProjectResponse,
  SettlementResponse,
} from "../types/domain.js";

export function toProjectResponse(
  project: IProjectDocument,
  settledToDate: number,
  pendingAmount: number
): ProjectResponse {
  return {
    id: String(project._id),
    name: project.name,
    code: project.code,
    location: project.location,
    status: project.status,
    contractValue: project.contractValue,
    settledToDate,
    pendingAmount,
    projectManager: project.projectManager,
    startDate: project.startDate.toISOString().slice(0, 10),
  };
}

export function toSettlementResponse(
  settlement: ISettlementDocument,
  projectName: string
): SettlementResponse {
  return {
    id: String(settlement._id),
    referenceNumber: settlement.referenceNumber,
    projectId: String(settlement.projectId),
    projectName,
    amount: settlement.amount,
    status: settlement.status,
    description: settlement.description,
    submittedAt: settlement.submittedAt?.toISOString(),
    reviewedAt: settlement.reviewedAt?.toISOString(),
    paidAt: settlement.paidAt?.toISOString(),
    dueDate: settlement.dueDate?.toISOString().slice(0, 10),
    documentsCount: settlement.documentsCount,
    notes: settlement.notes,
  };
}

export function settlementToActivity(
  settlement: ISettlementDocument
): ActivityResponse[] {
  const items: ActivityResponse[] = [];
  const ref = settlement.referenceNumber;
  const amount = settlement.amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  if (settlement.submittedAt) {
    items.push({
      id: `${settlement._id}-submitted`,
      action: "Settlement submitted",
      detail: `${ref} — ${amount}`,
      timestamp: settlement.submittedAt.toISOString(),
      type: "settlement",
    });
  }

  if (settlement.reviewedAt && settlement.status === "approved") {
    items.push({
      id: `${settlement._id}-approved`,
      action: "Settlement approved",
      detail: `${ref} — ${amount}`,
      timestamp: settlement.reviewedAt.toISOString(),
      type: "settlement",
    });
  }

  if (settlement.paidAt) {
    items.push({
      id: `${settlement._id}-paid`,
      action: "Payment received",
      detail: `${ref} — ${amount}`,
      timestamp: settlement.paidAt.toISOString(),
      type: "payment",
    });
  }

  return items;
}

export async function generateReferenceNumber(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `STL-${year}-`;
  const { Settlement } = await import("../models/Settlement.model.js");
  const count = await Settlement.countDocuments({
    referenceNumber: { $regex: `^${prefix}` },
  });
  const seq = String(count + 1).padStart(4, "0");
  return `${prefix}${seq}`;
}
