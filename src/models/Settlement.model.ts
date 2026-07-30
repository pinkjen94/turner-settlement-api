import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { SettlementStatus } from "../types/domain.js";

export interface ISettlement {
  userId: Types.ObjectId;
  projectId: Types.ObjectId;
  referenceNumber: string;
  amount: number;
  status: SettlementStatus;
  description: string;
  invoiceNumber?: string;
  periodStart?: Date;
  periodEnd?: Date;
  dueDate?: Date;
  submittedAt?: Date;
  reviewedAt?: Date;
  paidAt?: Date;
  notes?: string;
  documentsCount: number;
}

export interface ISettlementDocument extends ISettlement, Document {}

const settlementSchema = new Schema<ISettlementDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    referenceNumber: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, min: 0 },
    status: {
      type: String,
      enum: ["draft", "submitted", "under_review", "approved", "rejected", "paid"],
      default: "submitted",
    },
    description: { type: String, required: true, trim: true },
    invoiceNumber: { type: String, trim: true },
    periodStart: { type: Date },
    periodEnd: { type: Date },
    dueDate: { type: Date },
    submittedAt: { type: Date },
    reviewedAt: { type: Date },
    paidAt: { type: Date },
    notes: { type: String, trim: true },
    documentsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

settlementSchema.index({ userId: 1, createdAt: -1 });

export const Settlement: Model<ISettlementDocument> =
  mongoose.models.Settlement ??
  mongoose.model<ISettlementDocument>("Settlement", settlementSchema);
