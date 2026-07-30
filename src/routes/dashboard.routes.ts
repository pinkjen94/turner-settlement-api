import { Router, type Request } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import {
  getActivityForUser,
  getDashboardStatsForUser,
} from "../services/dashboard.service.js";

function userId(req: Request): string {
  return (req as AuthenticatedRequest).userId;
}

export const dashboardRouter = Router();

dashboardRouter.get("/stats", async (req, res, next) => {
  try {
    const stats = await getDashboardStatsForUser(userId(req));
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

dashboardRouter.get("/activity", async (req, res, next) => {
  try {
    const activity = await getActivityForUser(userId(req));
    res.json(activity);
  } catch (err) {
    next(err);
  }
});
