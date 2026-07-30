import { Router, type Request } from "express";
import type { AuthenticatedRequest } from "../middleware/auth.middleware.js";
import {
  createSettlementForUser,
  getSettlementForUser,
  listSettlementsForUser,
} from "../services/settlement.service.js";

function userId(req: Request): string {
  return (req as AuthenticatedRequest).userId;
}

export const settlementRouter = Router();

settlementRouter.get("/", async (req, res, next) => {
  try {
    const settlements = await listSettlementsForUser(userId(req));
    res.json(settlements);
  } catch (err) {
    next(err);
  }
});

settlementRouter.get("/:id", async (req, res, next) => {
  try {
    const settlement = await getSettlementForUser(userId(req), req.params.id);
    res.json(settlement);
  } catch (err) {
    next(err);
  }
});

settlementRouter.post("/", async (req, res, next) => {
  try {
    const settlement = await createSettlementForUser(userId(req), req.body);
    res.status(201).json(settlement);
  } catch (err) {
    next(err);
  }
});
