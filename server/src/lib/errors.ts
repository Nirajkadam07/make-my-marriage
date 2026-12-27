import { ERROR_STATUS, type ErrorCode } from "@mmm/shared";

/** The only error type services and middleware should throw on purpose. */
export class AppError extends Error {
  override readonly name = "AppError";
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    /** Shown to the user, so keep internals out of it. */
    message: string,
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.status = ERROR_STATUS[code];
  }
}
