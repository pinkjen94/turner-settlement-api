import dotenv from "dotenv";

dotenv.config();

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 8000),
  nodeEnv: process.env.NODE_ENV ?? "development",
  mongodbUri: required(
    "MONGODB_URI",
    process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/turner_settlement_bank"
  ),
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:3000",
  jwtSecret: required(
    "JWT_SECRET",
    process.env.JWT_SECRET ?? "dev-turner-settlement-secret-change-in-production"
  ),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  isProduction: process.env.NODE_ENV === "production",
} as const;
