import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";
import { env } from "../config/env.js";
import { PrismaClient } from "../generated/prisma/client.js";

const connection = { connectionString: env.DATABASE_URL };

/** The app's only PrismaClient. It connects on the first query, not on import. */
export const prisma = new PrismaClient({
  adapter: env.DB_DRIVER === "pg" ? new PrismaPg(connection) : new PrismaNeon(connection),
});
