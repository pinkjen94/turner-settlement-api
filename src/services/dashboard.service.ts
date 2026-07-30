import mongoose from "mongoose";
import { Project } from "../models/Project.model.js";
import { Settlement } from "../models/Settlement.model.js";
import type {
  ActivityResponse,
  DashboardStatsResponse,
} from "../types/domain.js";
import { settlementToActivity } from "../utils/serializers.js";

export async function getDashboardStatsForUser(
  userId: string
): Promise<DashboardStatsResponse> {
  const uid = new mongoose.Types.ObjectId(userId);
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  const [pendingCount, disbursedAgg, awaitingAgg, recentPaidCount, activeProjects] =
    await Promise.all([
      Settlement.countDocuments({
        userId: uid,
        status: { $in: ["submitted", "under_review", "approved"] },
      }),
      Settlement.aggregate([
        { $match: { userId: uid, status: "paid" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Settlement.aggregate([
        { $match: { userId: uid, status: "approved" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),
      Settlement.countDocuments({
        userId: uid,
        status: "paid",
        paidAt: { $gte: ninetyDaysAgo },
      }),
      Project.countDocuments({
        assignedUserIds: uid,
        status: "active",
      }),
    ]);

  return {
    pendingSettlements: pendingCount,
    totalDisbursed: disbursedAgg[0]?.total ?? 0,
    activeProjects,
    awaitingPayment: awaitingAgg[0]?.total ?? 0,
    recentPaymentsCount: recentPaidCount,
  };
}

export async function getActivityForUser(
  userId: string
): Promise<ActivityResponse[]> {
  const settlements = await Settlement.find({
    userId: new mongoose.Types.ObjectId(userId),
  })
    .sort({ updatedAt: -1 })
    .limit(20);

  const activities = settlements.flatMap(settlementToActivity);

  return activities
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);
}
