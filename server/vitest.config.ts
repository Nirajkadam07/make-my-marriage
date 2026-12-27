import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // Fixed values, so tests never depend on a local .env
    env: {
      NODE_ENV: "test",
      APP_URL: "http://localhost:5173",
      DATABASE_URL: "postgresql://test:test@localhost:5432/test",
      DIRECT_URL: "postgresql://test:test@localhost:5432/test",
      JWT_ACCESS_SECRET: "test-secret-that-is-at-least-32-characters",
    },
  },
});
