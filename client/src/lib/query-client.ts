import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./api";

/** One retry for network and server errors. A 4xx would only fail the same way again. */
export function shouldRetry(failures: number, error: Error): boolean {
  const refused = error instanceof ApiError && error.status >= 400 && error.status < 500;
  return failures < 1 && !refused;
}

export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: shouldRetry } },
});
