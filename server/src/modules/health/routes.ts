import { Router } from "express";
import { ok } from "../../lib/respond.js";
import { checkDatabase, getHealth } from "./service.js";

export const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  ok(res, getHealth());
});

healthRoutes.get("/db", async (_req, res) => {
  ok(res, await checkDatabase());
});
