import { describe, expect, it } from "vitest";
import { z } from "zod";
import { isoDate, paginationQuery, paise, positivePaise, updatedAtGuard, uuid } from "./common.js";

const accepts = (schema: z.ZodType, value: unknown) => schema.safeParse(value).success;

describe("uuid", () => {
  it("accepts a UUID", () => {
    expect(accepts(uuid, "3f2b8c1e-9a4d-4e6f-8b7a-1c2d3e4f5a6b")).toBe(true);
  });

  it.each(["", "123", "3f2b8c1e-9a4d-4e6f-8b7a", null])("rejects %j", (value) => {
    expect(accepts(uuid, value)).toBe(false);
  });
});

describe("paise", () => {
  it.each([0, 1, 4000050, Number.MAX_SAFE_INTEGER])("accepts %d", (value) => {
    expect(accepts(paise, value)).toBe(true);
  });

  it.each([-1, 1.5, "100", NaN, Number.MAX_SAFE_INTEGER + 1, null])("rejects %j", (value) => {
    expect(accepts(paise, value)).toBe(false);
  });
});

describe("positivePaise", () => {
  it("accepts 1", () => {
    expect(accepts(positivePaise, 1)).toBe(true);
  });

  it.each([0, -1, 1.5, "100"])("rejects %j", (value) => {
    expect(accepts(positivePaise, value)).toBe(false);
  });
});

describe("isoDate", () => {
  it.each(["2027-02-14", "2028-02-29"])("accepts %s", (value) => {
    expect(accepts(isoDate, value)).toBe(true);
  });

  it.each(["2027-02-30", "2027-02-29", "2027-2-14", "14-02-2027", "2027-02-14T00:00:00Z", ""])(
    "rejects %j",
    (value) => {
      expect(accepts(isoDate, value)).toBe(false);
    },
  );
});

describe("paginationQuery", () => {
  it("fills in the defaults", () => {
    expect(paginationQuery.parse({})).toEqual({ page: 1, limit: 50 });
  });

  it("turns query strings into numbers", () => {
    expect(paginationQuery.parse({ page: "3", limit: "200" })).toEqual({ page: 3, limit: 200 });
  });

  it.each([
    { page: "0" },
    { page: "1.5" },
    { page: "abc" },
    { page: "" },
    { limit: "0" },
    { limit: "201" },
    { unknown: "x" },
  ])("rejects %j", (value) => {
    expect(accepts(paginationQuery, value)).toBe(false);
  });

  it("still rejects unknown fields when extended", () => {
    const query = paginationQuery.extend({ q: z.string() });
    expect(accepts(query, { q: "sharma" })).toBe(true);
    expect(accepts(query, { q: "sharma", unknown: "x" })).toBe(false);
  });
});

describe("updatedAtGuard", () => {
  it("accepts a UTC timestamp", () => {
    expect(accepts(updatedAtGuard, { updatedAt: "2027-01-10T08:15:00.000Z" })).toBe(true);
  });

  it.each([
    {},
    { updatedAt: null },
    { updatedAt: "2027-01-10" },
    { updatedAt: "2027-01-10T08:15:00.000+05:30" },
    { updatedAt: "2027-01-10T08:15:00.000Z", unknown: 1 },
  ])("rejects %j", (value) => {
    expect(accepts(updatedAtGuard, value)).toBe(false);
  });
});
