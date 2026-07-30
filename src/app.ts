import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/errorHandler.js";
import { healthRouter } from "./routes/health.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { authenticate } from "./middleware/auth.middleware.js";
import { projectRouter } from "./routes/project.routes.js";
import { settlementRouter } from "./routes/settlement.routes.js";
import { dashboardRouter } from "./routes/dashboard.routes.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/", (_req, res) => {
    res.json({
      message: "Turner Settlement Bank API",
      docs: "/api/health",
    });
  });

  app.use("/api/health", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/projects", authenticate, projectRouter);
  app.use("/api/settlements", authenticate, settlementRouter);
  app.use("/api/dashboard", authenticate, dashboardRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
