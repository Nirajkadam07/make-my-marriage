import { Router } from "express";
import { ok } from "../../lib/respond.js";
import { getHealth } from "./service.js";

export const healthRoutes = Router();

healthRoutes.get("/", (_req, res) => {
  ok(res, getHealth());
});
