import { z } from "zod";

export const uuid = z.uuid();

/** Integer paise, zero or more. */
export const paise = z.int().nonnegative();

/** Integer paise, greater than zero. */
export const positivePaise = z.int().positive();

/** A real calendar date, YYYY-MM-DD. */
export const isoDate = z.iso.date();

/**
 * Query string for lists. Values arrive as strings, so they are coerced.
 * Unknown fields are rejected; extend it to add a list's own filters.
 */
export const paginationQuery = z.strictObject({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
export type PaginationQuery = z.infer<typeof paginationQuery>;

/**
 * Optimistic locking: every PATCH body carries the `updatedAt` the client last saw (UTC).
 * Unknown fields are rejected; extend it with the fields that can be changed.
 */
export const updatedAtGuard = z.strictObject({
  updatedAt: z.iso.datetime(),
});
export type UpdatedAtGuard = z.infer<typeof updatedAtGuard>;
