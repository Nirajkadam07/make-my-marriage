import type { ApiSuccess, PageMeta } from "@mmm/shared";
import type { Response } from "express";

/** 200 with `{ data }`, or `{ data, meta }` for lists. */
export function ok<T>(res: Response, data: T): void;
export function ok<T>(res: Response, data: T[], meta: PageMeta): void;
export function ok(res: Response, data: unknown, meta?: PageMeta): void {
  res.status(200).json(meta ? { data, meta } : { data });
}

/** 201 with `{ data }`. */
export function created<T>(res: Response, data: T): void {
  res.status(201).json({ data } satisfies ApiSuccess<T>);
}
