import type { ApiError } from "@mmm/shared";
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { AppError } from "../lib/errors.js";
import { bigintsToNumbers } from "../lib/json.js";

/** One message per field, keyed by its path: `{ "answers.0.status": "..." }`. */
function fieldErrors(error: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const path = issue.path.map(String);
    const keys =
      issue.code === "unrecognized_keys"
        ? issue.keys.map((key) => [...path, key].join("."))
        : [path.join(".") || "root"];
    for (const key of keys) {
      fields[key] ??= issue.code === "unrecognized_keys" ? "Unknown field" : issue.message;
    }
  }
  return fields;
}

/** Errors Express itself raises when it can't read a request. */
function unreadableRequest(error: unknown): string | undefined {
  if (!(error instanceof Error)) return undefined;
  // A path like /events/%zz
  if (error instanceof URIError && "status" in error) return "The address is not valid.";
  // body-parser errors carry a type; those meant for the client also have expose: true
  if (!("type" in error && "expose" in error && error.expose === true)) return undefined;
  if (error.type === "entity.too.large") return "The request body is too large.";
  if (error.type === "entity.parse.failed") return "The request body is not valid JSON.";
  return "The request body could not be read.";
}

function toAppError(error: unknown): AppError {
  if (error instanceof AppError) return error;
  if (error instanceof ZodError) {
    return new AppError("VALIDATION_FAILED", "Some fields are invalid.", {
      fields: fieldErrors(error),
    });
  }
  const unreadable = unreadableRequest(error);
  if (unreadable) return new AppError("VALIDATION_FAILED", unreadable);
  return new AppError("INTERNAL", "Something went wrong. Please try again.");
}

/** Registered last. Express 5 also sends rejected async handlers here. */
export const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  const { code, message, details, status } = toAppError(error);
  if (status >= 500) console.error(error);

  // Too late for a clean reply: let Express close the connection
  if (res.headersSent) {
    next(error);
    return;
  }
  const body: ApiError = { error: { code, message, ...(details && { details }) } };
  // details can hold money, e.g. the latest record in STALE_UPDATE
  res.status(status).json(bigintsToNumbers(body));
};
