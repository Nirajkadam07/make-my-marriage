import express, { type RequestHandler } from "express";
import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { AppError } from "../lib/errors.js";
import { errorHandler } from "./error-handler.js";

const get = (handler: RequestHandler, path = "/") =>
  request(express().get("/{:id}", handler).use(errorHandler)).get(path);

afterEach(() => {
  vi.restoreAllMocks();
});

describe("errorHandler", () => {
  it("sends an AppError's code, status, message and details", async () => {
    const res = await get(() => {
      throw new AppError("RULE_VIOLATION", "This booking is voided.", { rule: "BOOKING_VOIDED" });
    });

    expect(res.status).toBe(422);
    expect(res.body).toEqual({
      error: {
        code: "RULE_VIOLATION",
        message: "This booking is voided.",
        details: { rule: "BOOKING_VOIDED" },
      },
    });
  });

  it("sends money in details as a number", async () => {
    const res = await get(() => {
      throw new AppError("STALE_UPDATE", "Someone else changed this.", {
        current: { totalPaise: 4000050n },
      });
    });

    expect(res.status).toBe(409);
    expect(res.body).toMatchObject({ error: { details: { current: { totalPaise: 4000050 } } } });
  });

  it("handles errors from async handlers", async () => {
    const res = await get(async () => {
      await Promise.resolve();
      throw new AppError("FORBIDDEN", "You can't do this.");
    });

    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: { code: "FORBIDDEN", message: "You can't do this." } });
  });

  it("lists each invalid field of a ZodError by its path", async () => {
    const schema = z.strictObject({
      name: z.string("Required"),
      answers: z.array(z.strictObject({ headcount: z.int("Must be a whole number") })),
    });
    const res = await get(() => {
      schema.parse({ answers: [{ headcount: 1.5, x: 1 }], extra: true });
    });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: {
        code: "VALIDATION_FAILED",
        message: "Some fields are invalid.",
        details: {
          fields: {
            name: "Required",
            "answers.0.headcount": "Must be a whole number",
            "answers.0.x": "Unknown field",
            extra: "Unknown field",
          },
        },
      },
    });
  });

  it("rejects a path that can't be decoded", async () => {
    const res = await get((_req, res) => void res.json({}), "/%zz");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      error: { code: "VALIDATION_FAILED", message: "The address is not valid." },
    });
  });

  it.each([
    ["a string", "secret"],
    ["an error with its own 4xx status", Object.assign(new Error("secret"), { status: 404 })],
  ])("treats %s as INTERNAL", async (_name, thrown) => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await get((_req, _res, next) => {
      next(thrown);
    });

    expect(res.status).toBe(500);
    expect(res.text).not.toContain("secret");
    expect(log).toHaveBeenCalledExactlyOnceWith(thrown);
  });

  it("closes the connection when the response has already started", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    await expect(
      get((_req, res) => {
        res.write("partial");
        throw new Error("too late");
      }),
    ).rejects.toThrow();
  });
});
