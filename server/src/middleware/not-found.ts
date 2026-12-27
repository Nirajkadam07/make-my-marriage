import type { RequestHandler } from "express";
import { AppError } from "../lib/errors.js";

/** Reached only when no route matched. */
export const notFound: RequestHandler = () => {
  throw new AppError("NOT_FOUND", "This address doesn't exist.");
};
