# Make My Marriage — System Design (MVP)

Nov 28, 2026 · @Niraj

## Architecture

Make My Marriage is a modular monolith: one React app and one Express API, both on Vercel's free tier, backed by three free services.

&#91;embedded content: system architecture · Vercel, Neon, Gmail SMTP, Cloudinary\]

The browser talks only to the Express API, except photo uploads, which go straight to Cloudinary using a signature from the API. YouTube live streams are embedded on the guest page by link and need no backend.

## Tech stack and repo structure

TypeScript end to end, one repo, every service on a free tier.

| Layer | Choice |
| --- | --- |
| Frontend | React + Vite, React Router, TanStack Query, React Hook Form, Tailwind CSS, shadcn/ui |
| Backend | Node.js + Express, run as one serverless function on Vercel |
| Validation | Zod, schemas shared by client and server |
| Database | PostgreSQL on Neon (pooled connection) |
| ORM | Prisma |
| Auth | Built in-house: bcrypt, jsonwebtoken, Node `crypto`, cookie-parser |
| Files | Cloudinary (signed direct uploads, archive API for zips) |
| Email | Nodemailer over Gmail SMTP (app password), templates in React Email; behind `sendEmail()` so the provider can change later |
| Scheduled jobs | Vercel Cron, once a day |
| Tests | Vitest + Supertest |
| CI | GitHub Actions |

```
make-my-marriage/
├── client/          React app (admin, manager, photographer, guest pages)
├── server/          Express API
│   ├── src/modules/ one folder per module
│   ├── src/middleware/
│   └── prisma/      schema, migrations, seed script
├── shared/          Zod schemas and shared types
├── .github/workflows/ci.yml
└── vercel.json      routes /api to Express, cron schedule
```

The repo uses npm workspaces so `client` and `server` can both import from `shared`.

## Backend modules and layering

The backend is a modular monolith: one Express app, split into modules that call each other only through service functions.

| Module | Owns |
| --- | --- |
| auth | Sign-up, login, logout, refresh, password reset, invite acceptance |
| weddings | Workspaces, memberships, member invites |
| events | Events, manager assignment, archive |
| tasks | Tasks and status |
| guests | Households, side tags, event mapping |
| invitations | Guest links, sending invites, RSVP, public guest API |
| finance | Vendors, bookings, payments, categories, audit log, void, flags, reports |
| photos | Upload signing, approval, albums, zip links |
| notifications | `sendEmail()`, templates, the daily email limit and bulk batches. No other module talks to the email provider |
| cron | Daily reminder job |

Each module has three layers:

1. **Routes** parse the request, validate it with Zod, and call a service. No business rules here.
2. **Services** hold all business rules ("managers can't edit expenses", "RSVP closes 36 hours before"). This is where tests focus.
3. **Data access** is Prisma calls, always filtered by `wedding_id`.

Errors are thrown as typed `AppError`s (e.g. `FORBIDDEN`, `NOT_FOUND`, `RSVP_CLOSED`) and turned into one JSON shape by a central error handler: `{ "error": { "code", "message", "details"? } }`.

## Authentication

Auth is built in-house with access and refresh tokens in httpOnly cookies. No external auth service.

| Token | Lifetime | Stored | Purpose |
| --- | --- | --- | --- |
| Access token (JWT) | 15 minutes | Cookie only | Sent on every API call; holds user id |
| Refresh token | 7 days | Cookie + hashed in `refresh_tokens` | Gets a new token pair |
| Member invite token | 7 days | Hashed in `member_invites` | Join a wedding as partner, manager or photographer |
| Password reset token | 1 hour | Hashed in `password_resets` | Set a new password, single use |
| Guest invite token | Until regenerated | `households.invite_token` | Guest page access, no login |

All random tokens come from `crypto.randomBytes(32)`. Only their SHA-256 hash is stored, except the guest token, which must be looked up directly.

**Login.** Check the password with bcrypt (cost 12). Issue both tokens as cookies with `httpOnly`, `secure`, `sameSite=lax`. The refresh cookie is scoped to the `/api/v1/auth` path.

**Refresh with rotation.** `POST /api/v1/auth/refresh` checks the refresh token's hash in the database, marks it revoked, and issues a new pair. If an already-revoked token is presented, it may have been stolen, so every refresh token for that user is revoked and they must log in again.

**Grace period.** Two tabs can refresh with the same token at the same moment. A token that was replaced by rotation (`replaced_by_id` is set) less than 30 seconds ago therefore gets a new pair instead of triggering the reuse rule. Tokens revoked by logout or password reset have no `replaced_by_id` and get no grace period.

**Frontend.** When an API call returns 401, the API client calls refresh once and retries. Only one refresh runs at a time: other calls that get a 401 meanwhile wait for the same refresh, then retry. If refresh fails, it sends the user to the login page.

**Logout.** Revoke the refresh token and clear both cookies.

**Member invites.** Admin enters an email and role (and events, for managers). The invitee gets an email link. Existing users accept with a click; new users set a name and password first. Accepting creates the membership and event assignments.

**Password reset.** Always respond "if that email exists, we sent a link", so the endpoint can't be used to check who has an account. Resetting revokes all refresh tokens.

## Authorization

Every permission check runs on the server, through a fixed middleware chain. The UI hides buttons for convenience only.

1. `authenticate` verifies the access token and sets `req.user`.
2. `loadMembership` reads `:weddingId` from the URL, loads the user's membership, and returns 404 if there is none (404, not 403, so wedding IDs can't be probed).
3. `requireRole('admin')` blocks anyone below the needed role.
4. `requireEventAccess` reads `:eventId` and lets through admins, or managers assigned to that event.

Rules that depend on data, such as "managers can only flag their own entries", live in the service layer, not middleware.

**Response shaping.** Services return different shapes per role. For managers, booking and payment responses drop `payer`, and no total or report endpoint is reachable. Fields are removed on the server, not hidden in the UI.

**Guest access.** Guest routes live under `/api/v1/public/invite/:token`, with no auth middleware. The token is looked up in `households`; an unknown token returns 404. Responses contain only the household name, the couple's names, city and welcome message, its invited events, its RSVP rows, stream links and approved photos for those events. These routes are rate-limited per IP.

**Photographer.** Can view the wedding and its events, sign and record photo uploads, and list their own uploads. Everything else is refused.

**Photos by role.** Admins see every photo, photographers only their own uploads, and managers only approved photos of their events.

Row-Level Security in Postgres is out of scope for v1.

## Data model

Eighteen PostgreSQL tables, managed by Prisma migrations, summarized below. Full column-level detail lives in the Database Design doc and schema.prisma. Everything a wedding owns hangs off `weddings.id`.

**Conventions**

- Primary keys are UUIDs; timestamps are `timestamptz` in UTC, displayed in IST.
- Money is stored as `bigint` paise (₹40,000.50 = `4000050`), never as decimals or floats.
- Every table has `created_at`; tables whose rows are edited through the API also have `updated_at`.
- Nothing financial is hard-deleted: events, households and vendors use `archived_at`; bookings and payments use `voided_at`.
- Status fields are Postgres enums.

| Group | Tables | Purpose |
| --- | --- | --- |
| Identity | users, refresh\_tokens, password\_resets | Accounts and sessions; not scoped to a wedding |
| Workspace | weddings, memberships, member\_invites, events, event\_managers, tasks | The wedding, who belongs to it, its events and tasks |
| Guests | households, event\_guests | Each household gets one invitation; event\_guests has one row per household per event, holding headcount and RSVP |
| Finance | categories, vendors, bookings, payments, finance\_audit\_log | Vendor → bookings (contracts) → payments; every change audited |
| Photos | photos | One album per event |
| System | rate\_limits | Request counters for rate limiting |

**Key constraints**

- `memberships`, `event_managers` and `event_guests` have composite primary keys, so duplicates are impossible.
- `tasks.assignee_id` must be a manager of that task's event or an admin; the service checks this.
- Balance due is computed (booking total minus the sum of its unvoided payments), not stored.
- Headcount lives on each invitation (per event), pre-filled from the household's default.
- Check constraints (positive amounts and headcounts, one audit target) are added in a hand-edited SQL migration.

## API endpoints

REST over JSON, all under `/api/v1`. [api-design.md](api-design.md) lists every endpoint with its access rules and examples, and [openapi.yaml](openapi.yaml) is the exact contract. They aren't repeated here, so the docs can't drift apart.

Below, `W` = `/api/v1/weddings/:weddingId` and `E` = `W/events/:eventId`.

## Key flows

Four flows carry most of the design risk. Each runs in a straight line.

**Photo upload (direct to Cloudinary)**

1. Admin or photographer picks files. The browser resizes any image over 10 MB to fit. The client asks `POST W/uploads/sign` for a signature, scoped to folder `weddings/{wid}/events/{eid}`.
2. The browser uploads each file straight to Cloudinary. Photos never pass through our serverless function.
3. The client sends the returned `public_id`s to `POST E/photos`, up to 100 per call. The rows are saved as `PENDING`.
4. Admin selects photos and calls `POST E/photos/approve`.
5. Guests get display URLs built with Cloudinary transformations (`w_1600,q_auto,f_auto`) and an original URL for download.
6. Zip: the server asks Cloudinary's archive API for a zip URL of that event's approved photos only (never the whole folder, which also holds pending ones), and redirects the guest to it.

Receipts use the same signing endpoint with a `receipts/` folder.

**Booking and payment edit, with audit**

1. Admin sends `PATCH W/bookings/:bid` or `PATCH W/payments/:pid` with changed fields.
2. The service opens one Prisma transaction: read the current row, compute changed fields, update the row, insert one `finance_audit_log` row per changed field.
3. If any step fails, nothing is saved. Void works the same way, writing an audit row with `action = VOID`.
4. If the entry was flagged, editing or voiding it also clears the flag and writes an `UNFLAG` row. An admin can instead dismiss the flag with a reason when the entry was right. Setting only `payer` leaves the flag in place.
5. Creating a booking or payment (by a manager or admin) also writes a `CREATE` audit row, so the log is complete from the start.
6. Managers pick a vendor from the admin-maintained list; they cannot create vendors.

**Guest RSVP**

1. Guest opens `/invite/:token`; the client calls `GET /api/v1/public/invite/:token`.
2. The page lists invited events, each showing open, closed (within 36 hours of start), already answered, or "Date to be announced" (no date yet, so no reply possible).
3. Guest submits `POST /api/v1/public/invite/:token/rsvp` with answers per event.
4. The server rejects events that are closed or already answered, and saves the rest with `responded_by_user_id` left null, which means the guest answered.

**Bulk email (invitations, event updates, thank-yous)**

1. The service works out the households, and sets aside those without an email or emailed too recently.
2. It checks how many emails went out in the last 24 hours (the `email:sent` rows in `rate_limits`). Bulk email stops at `EMAIL_DAILY_LIMIT` (400), which leaves room under Gmail's own limit for password resets and member invites.
3. It sends at most 50 per request, one by one, recording each success on the household (`last_invited_at` or `thank_you_sent_at`) as it goes, so a timeout never loses track of who was emailed. Event updates have no such column; for those the client relies on the `deferred` ids.
4. It returns `sent`, `skipped`, `noEmail`, `deferred` and `dailyLimitReached`. The client repeats the call with the deferred ids until they are done or the limit is reached; the admin sends the rest the next day.

**Daily reminder job**

1. Vercel Cron calls `GET /api/v1/cron/reminders` once a day; the route checks the `Authorization: Bearer <CRON_SECRET>` header.
2. It finds unvoided bookings with a balance due (total minus unvoided payments) and `next_due_date` within the next 3 days.
3. It groups them by wedding and sends one summary email to each wedding's admins.
4. It deletes `rate_limits` rows older than two days.

## Environments, deployment and CI

Three environments, each with its own Neon database branch and its own secrets. The Neon project and the Vercel functions both run in Singapore (`aws-ap-southeast-1` and `sin1`), the nearest Neon region to India; a Neon project's region can't be changed later.

| Environment | Runs where | Database | Deploys when |
| --- | --- | --- | --- |
| Local | Your machine (Vite + Express dev server) | Neon `dev` branch | — |
| Preview | Vercel preview URL | Neon `preview` branch | Every pull request |
| Production | Vercel production URL | Neon `main` branch | Merge to `main` |

**Environment variables:** `DATABASE_URL` (pooled), `DIRECT_URL` (for migrations), `JWT_ACCESS_SECRET`, `CLOUDINARY_*`, `EMAIL_*`, `APP_URL`, `CRON_SECRET`. Kept in Vercel settings and a local `.env`, never committed; `.env.example` lists them all. Refresh tokens are random and stored as hashes, so they need no secret.

Only production sends real email (`EMAIL_TRANSPORT=smtp`). Local, test and preview use `EMAIL_TRANSPORT=log`, which prints emails instead, so test data never reaches real guests.

**CI (GitHub Actions)** runs on every push and pull request:

1. Install dependencies.
2. Lint (ESLint) and type-check (`tsc --noEmit`).
3. Run tests against a throwaway Postgres container.
4. A pull request can be merged into `main` only when CI passes (GitHub branch protection). Vercel builds previews without waiting for CI, but production deploys only from `main`.

`prisma migrate deploy` runs as part of both the production and the preview build, each against its own Neon branch. All pull requests share the `preview` branch; if two of them migrate it in conflicting ways, reset it from `main` in Neon.

## Security, free-tier limits and testing

**Security**

- `helmet` for secure HTTP headers; CORS limited to the app's own domain.
- Rate limiting on `/auth/*` (login, forgot password) and `/public/*` (guest links).
- Every request body validated with Zod; unknown fields rejected.
- Uploads: only signed, folder-scoped Cloudinary uploads; images for photos, images or PDF for receipts.
- Cookies `httpOnly`, `secure`, `sameSite=lax`; state-changing requests only via POST, PATCH, PUT, DELETE.

Vercel functions don't share memory between requests, so the rate limiter needs a shared store. For v1, a small Postgres table of request counts per key and minute is enough; no Redis needed. The same table counts emails sent per hour.

**Free-tier guardrails**

- Bulk emails go out at most 50 per request and stop at 400 in 24 hours, to stay under Gmail's limit of about 500 a day. The rest are returned as `deferred`.
- Each album holds at most 300 photos; uploads beyond that are refused with a clear message.
- Photos over 10 MB, Cloudinary's free-plan limit per image, are resized in the browser before upload. Smaller ones are kept as they are.
- Cloudinary's free plan gives 25 credits a month; one credit is 1 GB of storage or 1 GB of bandwidth. PDF and ZIP delivery is off by default, so turn on "Allow delivery of PDF and ZIP files" under Settings > Security for receipts and album zips to work.
- Serverless requests stay short: no image processing or zipping on our server.

**Testing**

| Layer | What | Tool |
| --- | --- | --- |
| Unit | Service rules: RSVP cutoff, finance audit diff, balance due, permission helpers, paise maths | Vitest |
| Integration | API routes against a real test database: each role hits each protected route | Vitest + Supertest |
| Manual | Guest page on a phone, email templates, Cloudinary uploads | — |

The most valuable tests are the permission matrix from the PRD, run as integration tests: for every route, check that the allowed roles succeed and everyone else gets 403 or 404.

## Settled questions

- **Cloudinary:** signed uploads and zip archives work with the free plan once PDF and ZIP delivery is turned on. Test a real album zip when the photos module is built.
- **Email:** no domain yet, so v1 uses Gmail SMTP instead of Resend, which needs a verified domain. Bulk email stops at 400 a day.
- **Photo cap:** 300 per album.
- **Due-date reminder:** starts 3 days before.
- **Region:** Singapore for both Neon and Vercel.
