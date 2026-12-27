import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 doesn't load .env itself. Variables that are already set win over the file.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Migrations need the direct connection, not the pooled one. Blank is allowed because
    // `prisma generate` runs on install, before any .env exists.
    url: process.env.DIRECT_URL ?? "",
  },
});
