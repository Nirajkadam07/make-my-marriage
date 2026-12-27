import { describe, expect, it } from "vitest";
import { parseEnv } from "./env.js";

const valid = {
  APP_URL: "http://localhost:5173",
  DATABASE_URL: "postgresql://user:password@localhost:5432/db",
  DIRECT_URL: "postgres://user:password@localhost:5432/db",
  JWT_ACCESS_SECRET: "x".repeat(32),
};

describe("parseEnv", () => {
  it("fills in the defaults, and ignores unrelated variables", () => {
    expect(parseEnv({ ...valid, PATH: "/bin" })).toEqual({
      ...valid,
      NODE_ENV: "development",
      PORT: 3000,
      DB_DRIVER: "neon",
    });
  });

  it("reads PORT as a number", () => {
    expect(parseEnv({ ...valid, PORT: "8080" }).PORT).toBe(8080);
  });

  it.each(Object.keys(valid))("names %s when it is missing or blank", (name) => {
    expect(() => parseEnv({ ...valid, [name]: undefined })).toThrow(`${name}: missing`);
    expect(() => parseEnv({ ...valid, [name]: "" })).toThrow(`${name}: missing`);
  });

  it("lists every problem at once", () => {
    expect(() => parseEnv({})).toThrow(
      /APP_URL: missing\n.*DATABASE_URL: missing\n.*DIRECT_URL: missing\n.*JWT_ACCESS_SECRET: missing/,
    );
  });

  it.each([
    ["PORT", "abc"],
    ["NODE_ENV", "staging"],
    ["DB_DRIVER", "mysql"],
    ["APP_URL", "localhost-5173"],
    ["DATABASE_URL", "mysql://user:hunter2@localhost/db"],
    ["JWT_ACCESS_SECRET", "too-short"],
  ])("rejects an invalid %s without printing its value", (name, value) => {
    const parse = () => parseEnv({ ...valid, [name]: value });

    expect(parse).toThrow(`- ${name}: `);
    expect(parse).not.toThrow(value);
  });
});
