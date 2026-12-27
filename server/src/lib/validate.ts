import type { Request, RequestHandler } from "express";
import type { z } from "zod";

interface Schemas {
  body?: z.ZodType;
  query?: z.ZodType;
  params?: z.ZodType;
}

type Validated<S extends Schemas> = {
  [K in keyof S]: S[K] extends z.ZodType ? z.output<S[K]> : never;
};

/**
 * Validates parts of the request and puts the parsed values in `res.locals`, typed for the
 * handlers that follow. They aren't written back to `req` because Express 5 makes `req.query`
 * read-only. A failure throws a ZodError, which the error handler turns into VALIDATION_FAILED.
 */
export function validate<S extends Schemas>(
  schemas: S,
): RequestHandler<Request["params"], unknown, unknown, Request["query"], Validated<S>> {
  return (req, res, next) => {
    const parsed: Partial<Record<keyof Schemas, unknown>> = {};
    if (schemas.params) parsed.params = schemas.params.parse(req.params);
    if (schemas.query) parsed.query = schemas.query.parse(req.query);
    // Express 5 leaves req.body undefined when no body was sent
    if (schemas.body) parsed.body = schemas.body.parse(req.body ?? {});
    Object.assign(res.locals, parsed);
    next();
  };
}
