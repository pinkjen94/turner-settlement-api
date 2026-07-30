import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { ProjectStatus } from "../types/domain.js";

export interface IProject {
  name: string;
  code: string;
  location: string;
  status: ProjectStatus;
  contractValue: number;
  projectManager: string;
  startDate: Date;
  assignedUserIds: Types.ObjectId[];
}

export interface IProjectDocument extends IProject, Document {}

const projectSchema = new Schema<IProjectDocument>(
  {
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true },
    location: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["active", "completed", "on_hold"],
      default: "active",
    },
    contractValue: { type: Number, required: true, min: 0 },
    projectManager: { type: String, required: true, trim: true },
    startDate: { type: Date, required: true },
    assignedUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const Project: Model<IProjectDocument> =
  mongoose.models.Project ??
  mongoose.model<IProjectDocument>("Project", projectSchema);
