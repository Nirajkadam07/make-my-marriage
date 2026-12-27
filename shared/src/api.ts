import type { ErrorCode } from "./errors.js";

export interface PageMeta {
  page: number;
  limit: number;
  /** Matching records across all pages. */
  total: number;
}

export interface ApiSuccess<T> {
  data: T;
}

export interface ApiList<T> {
  data: T[];
  meta: PageMeta;
}

export interface ApiError {
  error: {
    code: ErrorCode;
    /** Safe to show the user. */
    message: string;
    /** Differs by code; see docs/api-design.md. */
    details?: Record<string, unknown>;
  };
}
