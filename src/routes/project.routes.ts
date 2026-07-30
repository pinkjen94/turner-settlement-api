import { Router, type Request } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import { listProjectsForUser } from "../services/project.service.js";

function userId(req: Request): string {
  return (req as AuthenticatedRequest).userId;
}

export const projectRouter = Router();

projectRouter.get("/", async (req, res, next) => {
  try {
    const projects = await listProjectsForUser(userId(req));
    res.json(projects);
  } catch (err) {
    next(err);
  }
});
