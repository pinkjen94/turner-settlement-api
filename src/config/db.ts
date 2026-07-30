import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase(): Promise<void> {
  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(env.mongodbUri);
    console.log(`MongoDB connected: ${mongoose.connection.name}`);
  } catch (err) {
    console.error("\nCould not connect to MongoDB at", env.mongodbUri);
    console.error("Make sure MongoDB is running:");
    console.error("  Windows: net start MongoDB");
    console.error("  Or open Services and start the 'MongoDB' service.\n");
    throw err;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  console.log("MongoDB disconnected");
}

export function getDatabaseStatus() {
  const state = mongoose.connection.readyState;

  const labels: Record<number, string> = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };

  return {
    status: labels[state] ?? "unknown",
    readyState: state,
    name: mongoose.connection.name || null,
    host: mongoose.connection.host || null,
  };
}
