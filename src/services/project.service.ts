import mongoose from "mongoose";
import { Project, type IProjectDocument } from "../models/Project.model.js";
import { Settlement } from "../models/Settlement.model.js";
import type { ProjectResponse } from "../types/domain.js";
import { toProjectResponse } from "../utils/serializers.js";
import { AppError } from "../middleware/errorHandler.js";

async function getProjectMetrics(userId: string, projectId: mongoose.Types.ObjectId) {
  const uid = new mongoose.Types.ObjectId(userId);

  const [paidAgg, pendingAgg] = await Promise.all([
    Settlement.aggregate([
      {
        $match: {
          userId: uid,
          projectId,
          status: "paid",
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    Settlement.aggregate([
      {
        $match: {
          userId: uid,
          projectId,
          status: { $in: ["submitted", "under_review", "approved"] },
        },
      },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    settledToDate: paidAgg[0]?.total ?? 0,
    pendingAmount: pendingAgg[0]?.total ?? 0,
  };
}

async function mapProject(
  project: IProjectDocument,
  userId: string
): Promise<ProjectResponse> {
  const metrics = await getProjectMetrics(userId, project._id);
  return toProjectResponse(project, metrics.settledToDate, metrics.pendingAmount);
}

export async function listProjectsForUser(userId: string): Promise<ProjectResponse[]> {
  const projects = await Project.find({
    assignedUserIds: new mongoose.Types.ObjectId(userId),
  }).sort({ startDate: -1 });

  return Promise.all(projects.map((p) => mapProject(p, userId)));
}

export async function getProjectForUser(
  userId: string,
  projectId: string
): Promise<IProjectDocument> {
  if (!mongoose.Types.ObjectId.isValid(projectId)) {
    throw new AppError(400, "Invalid project id");
  }

  const project = await Project.findOne({
    _id: projectId,
    assignedUserIds: new mongoose.Types.ObjectId(userId),
  });

  if (!project) {
    throw new AppError(404, "Project not found");
  }

  return project;
}
