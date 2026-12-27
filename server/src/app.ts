// First, so a missing variable stops the app wherever it is started from
import "./config/env.js";

import cookieParser from "cookie-parser";
import express, { Router, type Express } from "express";
import helmet from "helmet";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { healthRoutes } from "./modules/health/routes.js";

/** Builds the app without listening, so tests and the Vercel function can import it. */
export function createApp(): Express {
  const app = express();

  app.use(helmet());
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  const api = Router();
  api.use("/health", healthRoutes);
  app.use("/api/v1", api);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
