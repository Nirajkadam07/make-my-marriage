import { paginationQuery, updatedAtGuard, uuid } from "@mmm/shared";
import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { errorHandler } from "../middleware/error-handler.js";
import { created, ok } from "./respond.js";
import { validate } from "./validate.js";

const app = express()
  .use(express.json())
  .get("/items", validate({ query: paginationQuery }), (_req, res) => {
    const { page, limit } = res.locals.query;
    ok(res, ["a"], { page, limit, total: 1 });
  })
  .patch(
    "/items/:id",
    validate({ params: z.strictObject({ id: uuid }), body: updatedAtGuard }),
    (_req, res) => {
      const id: string = res.locals.params.id;
      const updatedAt: string = res.locals.body.updatedAt;
      // @ts-expect-error query wasn't validated here, so it isn't available
      void res.locals.query;
      created(res, { id, updatedAt, totalPaise: 4000050n });
    },
  )
  .use(errorHandler);

const id = "3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b";
const updatedAt = "2027-01-10T08:15:00.000Z";

describe("validate", () => {
  it("passes parsed query values and defaults to the handler", async () => {
    const res = await request(app).get("/items?page=2");

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: ["a"], meta: { page: 2, limit: 50, total: 1 } });
  });

  it("passes parsed params and body to the handler", async () => {
    const res = await request(app).patch(`/items/${id}`).send({ updatedAt });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ data: { id, updatedAt, totalPaise: 4000050 } });
  });

  it.each([
    ["query", () => request(app).get("/items?limit=201"), "limit"],
    ["params", () => request(app).patch("/items/1").send({ updatedAt }), "id"],
    ["body", () => request(app).patch(`/items/${id}`).send({ updatedAt, x: 1 }), "x"],
    ["missing body", () => request(app).patch(`/items/${id}`), "updatedAt"],
  ])("rejects an invalid %s", async (_name, send, field) => {
    const res = await send();

    expect(res.status).toBe(400);
    expect(res.body).toMatchObject({
      error: {
        code: "VALIDATION_FAILED",
        details: { fields: { [field]: expect.any(String) as string } },
      },
    });
  });
});
