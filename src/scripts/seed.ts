import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDatabase, disconnectDatabase } from "../config/db.js";
import { Project } from "../models/Project.model.js";
import { Settlement } from "../models/Settlement.model.js";
import { User } from "../models/User.model.js";

dotenv.config();

const DEMO_EMAIL = "demo@turner-settlement.com";
const DEMO_PASSWORD = "password123";

const projectsSeed = [
  {
    code: "TCC-NY-2401",
    name: "Midtown Medical Center Expansion",
    location: "New York, NY",
    status: "active" as const,
    contractValue: 4200000,
    projectManager: "Sarah Chen",
    startDate: new Date("2024-03-15"),
  },
  {
    code: "TCC-TX-2388",
    name: "Riverside Data Center Phase II",
    location: "Austin, TX",
    status: "active" as const,
    contractValue: 8900000,
    projectManager: "Marcus Webb",
    startDate: new Date("2023-11-01"),
  },
  {
    code: "TCC-MA-2412",
    name: "University Science Building",
    location: "Boston, MA",
    status: "active" as const,
    contractValue: 2100000,
    projectManager: "Elena Rodriguez",
    startDate: new Date("2024-06-01"),
  },
  {
    code: "TCC-FL-2290",
    name: "Airport Terminal Modernization",
    location: "Miami, FL",
    status: "on_hold" as const,
    contractValue: 12500000,
    projectManager: "James Okonkwo",
    startDate: new Date("2023-04-20"),
  },
  {
    code: "TCC-IL-2405",
    name: "Corporate HQ Renovation",
    location: "Chicago, IL",
    status: "active" as const,
    contractValue: 3200000,
    projectManager: "Amy Foster",
    startDate: new Date("2024-08-10"),
  },
  {
    code: "TCC-CO-2375",
    name: "Stadium Seating Upgrade",
    location: "Denver, CO",
    status: "completed" as const,
    contractValue: 1800000,
    projectManager: "David Park",
    startDate: new Date("2022-09-01"),
  },
];

type SettlementSeed = {
  referenceNumber: string;
  projectCode: string;
  amount: number;
  status: "submitted" | "under_review" | "approved" | "rejected" | "paid";
  description: string;
  submittedAt: Date;
  reviewedAt?: Date;
  paidAt?: Date;
  dueDate?: Date;
  notes?: string;
  documentsCount: number;
};

const settlementsSeed: SettlementSeed[] = [
  {
    referenceNumber: "STL-2026-0042",
    projectCode: "TCC-NY-2401",
    amount: 94500,
    status: "under_review",
    description: "Pay Application #7 — Electrical rough-in",
    submittedAt: new Date("2026-07-20T14:30:00Z"),
    dueDate: new Date("2026-08-05"),
    documentsCount: 3,
  },
  {
    referenceNumber: "STL-2026-0038",
    projectCode: "TCC-TX-2388",
    amount: 62400,
    status: "approved",
    description: "Pay Application #12 — HVAC installation",
    submittedAt: new Date("2026-07-15T09:00:00Z"),
    reviewedAt: new Date("2026-07-22T11:00:00Z"),
    dueDate: new Date("2026-07-30"),
    documentsCount: 4,
  },
  {
    referenceNumber: "STL-2026-0035",
    projectCode: "TCC-MA-2412",
    amount: 30500,
    status: "submitted",
    description: "Pay Application #3 — Plumbing fixtures",
    submittedAt: new Date("2026-07-18T16:45:00Z"),
    dueDate: new Date("2026-08-01"),
    documentsCount: 2,
  },
  {
    referenceNumber: "STL-2026-0029",
    projectCode: "TCC-NY-2401",
    amount: 78200,
    status: "paid",
    description: "Pay Application #6 — Fire protection",
    submittedAt: new Date("2026-06-28T10:00:00Z"),
    reviewedAt: new Date("2026-07-05T14:00:00Z"),
    paidAt: new Date("2026-07-10T09:30:00Z"),
    documentsCount: 3,
  },
  {
    referenceNumber: "STL-2026-0021",
    projectCode: "TCC-TX-2388",
    amount: 115000,
    status: "paid",
    description: "Pay Application #11 — Structural steel",
    submittedAt: new Date("2026-06-10T08:00:00Z"),
    reviewedAt: new Date("2026-06-18T12:00:00Z"),
    paidAt: new Date("2026-06-22T10:00:00Z"),
    documentsCount: 5,
  },
  {
    referenceNumber: "STL-2026-0015",
    projectCode: "TCC-IL-2405",
    amount: 42000,
    status: "rejected",
    description: "Change Order #2 — Lobby finishes",
    submittedAt: new Date("2026-05-22T13:00:00Z"),
    reviewedAt: new Date("2026-05-30T09:00:00Z"),
    documentsCount: 2,
    notes: "Missing signed lien waiver for prior period.",
  },
];

async function ensureDemoUser() {
  let user = await User.findOne({ email: DEMO_EMAIL });

  if (!user) {
    const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12);
    user = await User.create({
      firstName: "Jane",
      lastName: "Smith",
      email: DEMO_EMAIL,
      password: hashedPassword,
      companyName: "Acme Electrical Contractors",
      phone: "(555) 234-5678",
    });
    console.log(`Created demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  } else {
    console.log(`Using existing demo user: ${DEMO_EMAIL}`);
  }

  return user;
}

async function seed() {
  await connectDatabase();

  const demoUser = await ensureDemoUser();
  const allUsers = await User.find();
  const userIds = allUsers.map((u) => u._id);

  await Settlement.deleteMany({});
  await Project.deleteMany({});

  const projectMap = new Map<string, mongoose.Types.ObjectId>();

  for (const data of projectsSeed) {
    const project = await Project.create({
      ...data,
      assignedUserIds: userIds,
    });
    projectMap.set(data.code, project._id);
    console.log(`  Project: ${data.code}`);
  }

  for (const data of settlementsSeed) {
    const projectId = projectMap.get(data.projectCode);
    if (!projectId) continue;

    await Settlement.create({
      userId: demoUser._id,
      projectId,
      referenceNumber: data.referenceNumber,
      amount: data.amount,
      status: data.status,
      description: data.description,
      submittedAt: data.submittedAt,
      reviewedAt: data.reviewedAt,
      paidAt: data.paidAt,
      dueDate: data.dueDate,
      notes: data.notes,
      documentsCount: data.documentsCount,
    });
    console.log(`  Settlement: ${data.referenceNumber}`);
  }

  console.log("\nSeed complete.");
  console.log(`Sign in with: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

seed()
  .then(() => disconnectDatabase())
  .catch(async (err) => {
    console.error("Seed failed:", err);
    await disconnectDatabase();
    process.exit(1);
  });
