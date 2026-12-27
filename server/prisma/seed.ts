// Development data. Safe to run twice: it adds only what is missing and changes nothing else.
import { hash } from "bcrypt";
import { env } from "../src/config/env.js";
import { prisma } from "../src/lib/prisma.js";
import { DEFAULT_CATEGORIES, DEFAULT_EVENTS } from "../src/modules/weddings/defaults.js";

const EMAIL = "priya@example.com";
const WEDDING = "Priya & Arjun";

async function seed(password: string) {
  const passwordHash = await hash(password, 12);

  await prisma.$transaction(async (tx) => {
    const priya = await tx.user.upsert({
      where: { email: EMAIL },
      update: {},
      create: { name: "Priya Sharma", email: EMAIL, passwordHash },
    });

    const wedding =
      (await tx.wedding.findFirst({ where: { name: WEDDING, createdById: priya.id } })) ??
      (await tx.wedding.create({
        data: { name: WEDDING, brideName: "Priya", groomName: "Arjun", createdById: priya.id },
      }));
    const weddingId = wedding.id;

    await tx.membership.upsert({
      where: { weddingId_userId: { weddingId, userId: priya.id } },
      update: {},
      create: { weddingId, userId: priya.id, role: "ADMIN" },
    });

    // Event names aren't unique in the database, so look before adding
    const existing = await tx.event.findMany({ where: { weddingId }, select: { name: true } });
    const names = new Set(existing.map((event) => event.name));
    await tx.event.createMany({
      data: DEFAULT_EVENTS.map((name, sortOrder) => ({ weddingId, name, sortOrder })).filter(
        (event) => !names.has(event.name),
      ),
    });

    await tx.category.createMany({
      data: DEFAULT_CATEGORIES.map((name) => ({ weddingId, name, isDefault: true })),
      skipDuplicates: true,
    });
  });
}

try {
  if (env.NODE_ENV === "production") {
    throw new Error("The seed creates a user with a known email, so it won't run in production.");
  }
  const password = process.env.SEED_USER_PASSWORD;
  if (!password) throw new Error("Set SEED_USER_PASSWORD in server/.env first.");

  await seed(password);
  console.log(`Seeded "${WEDDING}". Log in as ${EMAIL} with SEED_USER_PASSWORD.`);
} finally {
  await prisma.$disconnect();
}
