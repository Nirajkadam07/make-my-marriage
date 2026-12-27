import { defineConfig } from "vitest/config";

const placeholder = "postgresql://test:test@localhost:5432/test";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // Tests never read server/.env, so they can't touch a real database by accident.
    // Database tests run only when DATABASE_URL is set in the shell, as in CI.
    env: {
      NODE_ENV: "test",
      APP_URL: "http://localhost:5173",
      DATABASE_URL: process.env.DATABASE_URL ?? placeholder,
      DIRECT_URL: process.env.DIRECT_URL ?? placeholder,
      HAS_TEST_DATABASE: process.env.DATABASE_URL ? "true" : "",
      JWT_ACCESS_SECRET: "test-secret-that-is-at-least-32-characters",
    },
  },
});
