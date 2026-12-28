import type { ApiError as ApiErrorBody, ErrorCode, PageMeta } from "@mmm/shared";

/** The only error `api` throws, apart from the AbortError of a cancelled request. */
export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    /** NETWORK_ERROR is added by the client: the API couldn't be reached or sent something unreadable. */
    readonly code: ErrorCode | "NETWORK_ERROR",
    /** Safe to show the user. */
    message: string,
    /** The HTTP status, or 0 when there was no response. */
    readonly status: number,
    /** Differs by code; see docs/api-design.md. */
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
  }
}

/** `data` is undefined for a 204, so use `void` as T there. `meta` is sent with lists only. */
export interface ApiResult<T, M = PageMeta> {
  data: T;
  meta?: M;
}

interface RequestOptions {
  signal?: AbortSignal;
}

function isErrorBody(body: unknown): body is ApiErrorBody {
  if (typeof body !== "object" || body === null || !("error" in body)) return false;
  const { error } = body;
  return typeof error === "object" && error !== null && "code" in error && "message" in error;
}

function isSuccessBody(body: unknown): body is ApiResult<unknown, unknown> {
  return typeof body === "object" && body !== null && "data" in body;
}

/** Undefined when the body isn't JSON, e.g. an error page from a proxy. */
async function readJson(response: Response): Promise<unknown> {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function request<T, M>(
  method: string,
  path: string,
  body?: unknown,
  { signal }: RequestOptions = {},
): Promise<ApiResult<T, M>> {
  let response: Response;
  let json: unknown;
  try {
    response = await fetch(`/api/v1${path}`, {
      method,
      credentials: "include",
      signal,
      ...(body !== undefined && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
    json = await readJson(response);
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new ApiError(
      "NETWORK_ERROR",
      "We couldn't reach the server. Check your connection and try again.",
      0,
    );
  }

  // TODO(Phase 1, auth): refresh on 401.
  // On 401 UNAUTHENTICATED, call POST /auth/refresh once and retry this request once. Only one
  // refresh may run at a time: other requests that get a 401 meanwhile wait for the same one.
  // If the refresh fails, send the user to /login. See "Authentication" in docs/system-design.md.

  if (response.ok) {
    if (response.status === 204) return { data: undefined as T };
    if (isSuccessBody(json)) return json as ApiResult<T, M>;
  } else if (isErrorBody(json)) {
    const { code, message, details } = json.error;
    throw new ApiError(code, message, response.status, details);
  }
  throw new ApiError(
    "NETWORK_ERROR",
    "The server isn't responding properly. Please try again in a moment.",
    response.status,
  );
}

/** Calls the API. Paths start after /api/v1, e.g. `api.get<Wedding>("/weddings/123")`. */
export const api = {
  get: <T, M = PageMeta>(path: string, options?: RequestOptions) =>
    request<T, M>("GET", path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T, never>("POST", path, body, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T, never>("PUT", path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T, never>("PATCH", path, body, options),
  delete: <T = void>(path: string, options?: RequestOptions) =>
    request<T, never>("DELETE", path, undefined, options),
};
