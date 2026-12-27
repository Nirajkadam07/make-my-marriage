import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.js";
import { checkDatabase, getHealth } from "./modules/health/service.js";

// Keeps the real service, but lets a test make it throw
vi.mock("./modules/health/service.js", { spy: true });

afterEach(() => {
  vi.restoreAllMocks();
});

const app = createApp();

describe("GET /api/v1/health", () => {
  it("returns 200 and the success envelope", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: { status: "ok", time: expect.stringMatching(/^\d{4}-\d\d-\d\dT[\d:.]+Z$/) as string },
    });
  });

  it("sends helmet's security headers", async () => {
    const res = await request(app).get("/api/v1/health");

    expect(res.headers).toHaveProperty("content-security-policy");
    expect(res.headers).not.toHaveProperty("x-powered-by");
  });
});

describe("GET /api/v1/health/db", () => {
  it.skipIf(!process.env.HAS_TEST_DATABASE)("returns 200 when the database answers", async () => {
    const res = await request(app).get("/api/v1/health/db");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { database: "ok" } });
  });

  it("returns 500 INTERNAL when it doesn't, without leaking why", async () => {
    vi.mocked(checkDatabase).mockRejectedValueOnce(new Error("can't reach secret-host"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    const res = await request(app).get("/api/v1/health/db");

    expect(res.status).toBe(500);
    expect(res.body).toMatchObject({ error: { code: "INTERNAL" } });
    expect(res.text).not.toContain("secret-host");
  });
});

describe("unknown routes", () => {
  it.each(["/api/v1/nope", "/nope", "/"])("GET %s returns 404 NOT_FOUND", async (path) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      error: { code: "NOT_FOUND", message: "This address doesn't exist." },
    });
  });
});

describe("a route that throws", () => {
  it("returns 500 INTERNAL without leaking the error, and logs it", async () => {
    const error = new Error("secret database detail");
    vi.mocked(getHealth).mockImplementationOnce(() => {
      throw error;
    });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const res = await request(app).get("/api/v1/health");

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      error: { code: "INTERNAL", message: "Something went wrong. Please try again." },
    });
    expect(res.text).not.toMatch(/secret|stack|\.ts/);
    expect(log).toHaveBeenCalledExactlyOnceWith(error);
  });
});

describe("unreadable requests", () => {
  it("rejects malformed JSON", async () => {
    const res = await request(app)
      .post("/api/v1/health")
      .set("Content-Type", "application/json")
      .send("{bad");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_FAILED", message: "The request body is not valid JSON." },
    });
  });

  it("rejects a body over 1 MB", async () => {
    const res = await request(app)
      .post("/api/v1/health")
      .send({ text: "x".repeat(1024 * 1024) });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_FAILED", message: "The request body is too large." },
    });
  });
});
