import { Router } from "express";
import { getDatabaseStatus } from "../config/db.js";

export const healthRouter = Router();

healthRouter.get("/", (_req, res) => {
  const db = getDatabaseStatus();

  res.json({
    status: "ok",
    service: "turner-settlement-api",
    timestamp: new Date().toISOString(),
    database: db,
  });
});
