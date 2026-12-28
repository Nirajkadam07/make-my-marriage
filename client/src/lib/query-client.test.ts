import { describe, expect, it } from "vitest";
import { ApiError } from "./api";
import { shouldRetry } from "./query-client";

describe("shouldRetry", () => {
  it.each([0, 500, 502])("retries status %i once", (status) => {
    const error = new ApiError("NETWORK_ERROR", "No", status);
    expect(shouldRetry(0, error)).toBe(true);
    expect(shouldRetry(1, error)).toBe(false);
  });

  it.each([400, 404, 409, 429])("never retries status %i", (status) => {
    expect(shouldRetry(0, new ApiError("NOT_FOUND", "No", status))).toBe(false);
  });
});
