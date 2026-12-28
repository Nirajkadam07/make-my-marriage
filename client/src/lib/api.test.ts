import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError } from "./api";

const fetchMock = vi.fn<typeof fetch>();
vi.stubGlobal("fetch", fetchMock);

afterEach(() => {
  fetchMock.mockReset();
});

function reply(status: number, body: unknown) {
  fetchMock.mockResolvedValueOnce(Response.json(body, { status }));
}

async function errorFrom(promise: Promise<unknown>): Promise<ApiError> {
  const error: unknown = await promise.catch((reason: unknown) => reason);
  if (!(error instanceof ApiError)) throw new Error("Expected an ApiError");
  return error;
}

describe("requests", () => {
  it("sends cookies, and no body or content type on a GET", async () => {
    reply(200, { data: null });
    await api.get("/health");

    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("/api/v1/health");
    expect(init).toMatchObject({ method: "GET", credentials: "include" });
    expect(init).not.toHaveProperty("body");
    expect(init).not.toHaveProperty("headers");
  });

  it("sends a body as JSON", async () => {
    reply(201, { data: { id: "1" } });
    await api.post("/weddings", { name: "Priya & Arjun" });

    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: '{"name":"Priya & Arjun"}',
    });
  });
});

describe("successful responses", () => {
  it("returns data", async () => {
    reply(200, { data: { status: "ok" } });
    expect(await api.get("/health")).toEqual({ data: { status: "ok" } });
  });

  it("returns data and meta for a list", async () => {
    const list = { data: [{ id: "1" }], meta: { page: 1, limit: 50, total: 1 } };
    reply(200, list);
    expect(await api.get("/weddings/1/tasks")).toEqual(list);
  });

  it("returns no data for a 204", async () => {
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));
    expect(await api.delete("/weddings/1/tasks/2")).toEqual({ data: undefined });
  });
});

describe("failures", () => {
  it("throws the API's error with its code, message, status and details", async () => {
    const details = { fields: { name: "Required" } };
    reply(400, {
      error: { code: "VALIDATION_FAILED", message: "Some fields are invalid.", details },
    });

    expect(await errorFrom(api.post("/weddings", {}))).toMatchObject({
      code: "VALIDATION_FAILED",
      message: "Some fields are invalid.",
      status: 400,
      details,
    });
  });

  it.each([
    ["an empty 502 from the dev proxy", 502, ""],
    ["an HTML error page", 500, "<h1>Error</h1>"],
    ["an HTML page with status 200", 200, "<!doctype html>"],
    ["JSON that isn't our envelope", 500, '{"message":"no"}'],
  ])("throws NETWORK_ERROR for %s", async (_name, status, body) => {
    fetchMock.mockResolvedValueOnce(new Response(body, { status }));
    expect(await errorFrom(api.get("/health"))).toMatchObject({ code: "NETWORK_ERROR", status });
  });

  it("throws NETWORK_ERROR with status 0 when there is no response", async () => {
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    expect(await errorFrom(api.get("/health"))).toMatchObject({ code: "NETWORK_ERROR", status: 0 });
  });

  it("passes a cancelled request's own error through", async () => {
    const abort = new DOMException("Aborted", "AbortError");
    fetchMock.mockRejectedValueOnce(abort);
    await expect(api.get("/health", { signal: AbortSignal.abort() })).rejects.toBe(abort);
  });
});
