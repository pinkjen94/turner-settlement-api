import mongoose from "mongoose";
import { Settlement, type ISettlementDocument } from "../models/Settlement.model.js";
import type {
  CreateSettlementBody,
  SettlementResponse,
} from "../types/domain.js";
import {
  generateReferenceNumber,
  toSettlementResponse,
} from "../utils/serializers.js";
import { AppError } from "../middleware/errorHandler.js";
import { getProjectForUser } from "./project.service.js";

async function enrichSettlement(
  settlement: ISettlementDocument
): Promise<SettlementResponse> {
  const { Project } = await import("../models/Project.model.js");
  const project = await Project.findById(settlement.projectId);
  return toSettlementResponse(settlement, project?.name ?? "Unknown Project");
}

export async function listSettlementsForUser(
  userId: string
): Promise<SettlementResponse[]> {
  const settlements = await Settlement.find({
    userId: new mongoose.Types.ObjectId(userId),
  }).sort({ submittedAt: -1, createdAt: -1 });

  return Promise.all(settlements.map(enrichSettlement));
}

export async function getSettlementForUser(
  userId: string,
  settlementId: string
): Promise<SettlementResponse> {
  if (!mongoose.Types.ObjectId.isValid(settlementId)) {
    throw new AppError(400, "Invalid settlement id");
  }

  const settlement = await Settlement.findOne({
    _id: settlementId,
    userId: new mongoose.Types.ObjectId(userId),
  });

  if (!settlement) {
    throw new AppError(404, "Settlement not found");
  }

  return enrichSettlement(settlement);
}

export async function createSettlementForUser(
  userId: string,
  input: CreateSettlementBody
): Promise<SettlementResponse> {
  if (!input.projectId || !input.description?.trim()) {
    throw new AppError(422, "Project and description are required");
  }

  if (!input.amount || input.amount <= 0) {
    throw new AppError(422, "Amount must be greater than zero");
  }

  await getProjectForUser(userId, input.projectId);

  const referenceNumber = await generateReferenceNumber();
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 14);

  const settlement = await Settlement.create({
    userId: new mongoose.Types.ObjectId(userId),
    projectId: new mongoose.Types.ObjectId(input.projectId),
    referenceNumber,
    amount: input.amount,
    status: "submitted",
    description: input.description.trim(),
    invoiceNumber: input.invoiceNumber?.trim(),
    periodStart: input.periodStart ? new Date(input.periodStart) : undefined,
    periodEnd: input.periodEnd ? new Date(input.periodEnd) : undefined,
    dueDate,
    submittedAt: new Date(),
    documentsCount: 0,
  });

  return enrichSettlement(settlement);
}
