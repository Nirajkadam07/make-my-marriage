import { prisma } from "../../lib/prisma.js";

export function getHealth() {
  return { status: "ok" as const, time: new Date().toISOString() };
}

/** Throws if the database can't be reached. */
export async function checkDatabase() {
  await prisma.$queryRaw`SELECT 1`;
  return { database: "ok" as const };
}
