# Make My Marriage

A web app for Indian couples to run a multi-event wedding (haldi, mehendi, sangeet, wedding, reception):
events and tasks, guests and RSVPs, a finance tracker with an audit trail, and photo sharing.
Course project (Namaste AI) and portfolio piece. Free tiers only.

## Source of truth

`docs/` is the source of truth. Read the relevant doc before building a feature. When docs disagree, use this order:

1. `docs/api-design.md` and `docs/openapi.yaml` — endpoints, request/response shapes, error codes
2. `docs/schema.prisma` — tables and columns. `server/prisma/schema.prisma` is the copy Prisma runs; keep the two identical
3. `docs/database-design.md` — constraints, raw SQL migration, key queries
4. `docs/system-design.md` — architecture, auth, authorization, flows
5. `docs/prd.md` — what the product must do (MVP scope)
6. `docs/design/DESIGN.md` and `docs/design/screens/` — visual design (Stitch output)

If something is missing or contradictory, stop and ask. Do not invent features that are not in the PRD.

## Stack

- TypeScript everywhere, Node.js 24, npm workspaces (one repo). TypeScript stays on 6.0 until typescript-eslint supports 7
- `client/`: React + Vite, React Router, TanStack Query, React Hook Form + Zod, Tailwind CSS v4, shadcn/ui
- `server/`: Express 5, Prisma 7 with the Neon adapter (`@prisma/adapter-neon`), Zod, bcrypt, jsonwebtoken, cookie-parser, helmet
- `shared/`: Zod schemas, enums, types and helpers used by both client and server
- Database: PostgreSQL on Neon (Neon adapter in deployed envs; `@prisma/adapter-pg` against a plain Postgres in CI). Files: Cloudinary. Email: Nodemailer over Gmail SMTP, only through `sendEmail()` in the notifications module (may move to Resend later). Cron: Vercel Cron.
- Hosting: ONE Vercel project. The React build is served as static files and the Express app runs as a Vercel Function under `/api`, on the same domain, so auth cookies stay first-party. Do not split web and API into separate domains. Region: Singapore for both Neon and the Vercel functions.
- Tests: Vitest (+ Supertest for the API). CI: GitHub Actions.

## Commands (from the repo root)

- `npm install` — install all workspaces
- `npm run dev` — client and server together, rebuilding `shared/` on change
- `npm run build` — build all workspaces
- `npm run lint` / `npm run typecheck` / `npm test` — must all pass before a task is done
- `npm run format` / `npm run format:check` — Prettier (skips `docs/` and this file)
- `npm run db:generate` / `db:migrate` / `db:deploy` / `db:seed` / `db:studio` — Prisma (server workspace)

Keep this list up to date when scripts change.

## Conventions

API
- Base path `/api/v1`. JSON, camelCase fields, UUID ids.
- Success: `{ "data": ... }` (lists add `"meta": { page, limit, total }`). Error: `{ "error": { code, message, details? } }`.
- Error codes come from the list in `docs/api-design.md`; throw `AppError(code, message, details?)`, never raw errors. Business rules without their own code use `RULE_VIOLATION` with `details.rule`.
- Every PATCH body includes `updatedAt`; update with `WHERE id = ? AND updated_at = ?`; no match → 409 `STALE_UPDATE`.
- Routes are thin: validate with the shared Zod schema, call a service, return the envelope. Business rules live in services.

Security and data
- Auth: access token (15 min) and refresh token (7 days, rotated, hashed in DB) in httpOnly cookies. No auth headers.
- Every protected route: `authenticate` → `loadMembership(weddingId)` → `requireRole` / `requireEventAccess`.
- Every query on wedding data filters by `weddingId`. A user outside the wedding gets 404, not 403.
- Managers never receive `payer` or finance totals: strip fields in the service, not the UI.
- Guest routes (`/api/v1/public/invite/:token`) need no login, are rate-limited, and return only the guest-safe shape.
- Money is integer paise (`BigInt` in Prisma, `number` in JSON). Never floats. Display as ₹1,25,000 (Indian grouping).
- Times stored in UTC, shown in IST. Calendar dates are `YYYY-MM-DD`.
- Finance records are never hard-deleted (void instead). Every booking/payment create, edit, flag, cleared flag and void writes `finance_audit_log` in the same transaction.
- One household gets one invitation (one link, one email). `event_guests` holds one row per household per event.

Frontend
- Follow `docs/design/DESIGN.md`: ivory page, white cards with hairline borders, deep rose (#8E2B47) only for the main action and active states, Cormorant Garamond for titles only, Inter for everything else.
- Mobile-first. Server data via TanStack Query; forms via React Hook Form + the shared Zod schema.
- Never store tokens in localStorage.
- Only one token refresh runs at a time; concurrent 401s wait for it, then retry once.

## How to work in this repo

- Work in small steps. For anything larger than one file, outline the plan first and wait for approval.
- One task per branch; suggest a Conventional Commit message (`feat:`, `fix:`, `chore:`) at the end.
- Add or update tests with every service or route change. Run lint, typecheck and tests before saying a task is done, and report the results.
- Do not add a dependency without saying why. Prefer what the stack already has.
- Never commit secrets. Real values live in `.env` files (git-ignored); keep `.env.example` files current.
- A change to an endpoint or the schema updates `docs/` in the same branch (api-design.md, openapi.yaml and a rebuilt api-docs.html, or both schema copies and database-design.md). Make no other edits in `docs/` unless asked.
