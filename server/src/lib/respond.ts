import type { ApiSuccess, PageMeta } from "@mmm/shared";
import type { Response } from "express";
import { bigintsToNumbers } from "./json.js";

/** 200 with `{ data }`, or `{ data, meta }` for lists. */
export function ok<T>(res: Response, data: T): void;
export function ok<T>(res: Response, data: T[], meta: PageMeta): void;
export function ok(res: Response, data: unknown, meta?: PageMeta): void {
  res.status(200).json(bigintsToNumbers(meta ? { data, meta } : { data }));
}

/** 201 with `{ data }`. */
export function created<T>(res: Response, data: T): void {
  res.status(201).json(bigintsToNumbers({ data } satisfies ApiSuccess<T>));
}
