import { z } from "zod";

const postgresUrl = z.url({ protocol: /^postgres(ql)?$/, error: "must be a postgresql:// URL" });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  APP_URL: z.url({ protocol: /^https?$/, error: "must be an http(s) URL" }),
  /** Pooled connection, used by the app. */
  DATABASE_URL: postgresUrl,
  /** Direct connection, used by migrations. */
  DIRECT_URL: postgresUrl,
  /** `pg` is for a plain Postgres: CI or local Docker. */
  DB_DRIVER: z.enum(["neon", "pg"]).default("neon"),
  JWT_ACCESS_SECRET: z.string().min(32, "must be at least 32 characters"),
});
export type Env = z.infer<typeof envSchema>;

/** Throws one error that names every missing or invalid variable, never its value. */
export function parseEnv(source: Record<string, string | undefined>): Env {
  // A blank line in .env ("DATABASE_URL=") counts as missing
  const present = Object.fromEntries(Object.entries(source).filter(([, value]) => value));
  const result = envSchema.safeParse(present);
  if (result.success) return result.data;

  const problems = result.error.issues.map((issue) => {
    const name = String(issue.path[0]);
    return `  - ${name}: ${name in present ? issue.message : "missing"}`;
  });
  throw new Error(
    `Invalid environment variables:\n${problems.join("\n")}\nSee server/.env.example.`,
  );
}

export const env = parseEnv(process.env);
