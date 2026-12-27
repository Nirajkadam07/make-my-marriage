# Make My Marriage — System Design (MVP)

Nov 28, 2026 · @Niraj

## Architecture

Make My Marriage is a modular monolith: one React app and one Express API, both on Vercel's free tier, backed by three free services.

&#91;embedded content: system architecture · Vercel, Neon, Resend, Cloudinary\]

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
| Email | Resend, templates in React Email |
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
| notifications | Email sending and templates |
| cron | Daily reminder job |

Each module has three layers:

1. **Routes** parse the request, validate it with Zod, and call a service. No business rules here.
2. **Services** hold all business rules ("managers can't edit expenses", "RSVP closes 36 hours before"). This is where tests focus.
3. **Data access** is Prisma calls, always filtered by `wedding_id`.

Errors are thrown as typed `AppError`s (e.g. `FORBIDDEN`, `NOT_FOUND`, `RSVP_CLOSED`) and turned into one JSON shape by a central error handler: `{ "error": { "code", "message" } }`.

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

**Login.** Check the password with bcrypt (cost 12). Issue both tokens as cookies with `httpOnly`, `secure`, `sameSite=lax`. The refresh cookie is scoped to the `/api/auth` path.

**Refresh with rotation.** `POST /api/auth/refresh` checks the refresh token's hash in the database, marks it revoked, and issues a new pair. If an already-revoked token is presented, it may have been stolen, so every refresh token for that user is revoked and they must log in again.

**Frontend.** When an API call returns 401, the API client calls refresh once and retries. If refresh also fails, it sends the user to the login page.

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

**Guest access.** Guest routes live under `/api/public/invite/:token`, with no auth middleware. The token is looked up in `households`; an unknown token returns 404. Responses contain only the household name, its invited events, its RSVP rows, stream links and approved photos for those events. These routes are rate-limited per IP.

**Photographer.** Can only call the photo upload-signing and photo-create endpoints, for events in their wedding.

Row-Level Security in Postgres is out of scope for v1.

## Data model

Eighteen PostgreSQL tables, managed by Prisma migrations, summarized below. Full column-level detail lives in the Database Design doc and schema.prisma. Everything a wedding owns hangs off `weddings.id`.

**Conventions**

- Primary keys are UUIDs; timestamps are `timestamptz` in UTC, displayed in IST.
- Money is stored as `bigint` paise (₹40,000.50 = `4000050`), never as decimals or floats.
- Every table has `created_at` and `updated_at`.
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
- `tasks.assignee_id` must be a manager of that task's event; the service checks this.
- Balance due is computed (booking total minus the sum of its unvoided payments), not stored.
- Headcount lives on each invitation (per event), pre-filled from the household's default.
- Check constraints (positive amounts and headcounts, one audit target) are added in a hand-edited SQL migration.

## API endpoints

REST over JSON, all under `/api`. Below, `W` = `/weddings/:weddingId` and `E` = `W/events/:eventId`. Access: A = admin, M = manager of that event, P = photographer, G = guest token, Any = logged-in user.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | /auth/signup | Public | Create account |
| POST | /auth/login | Public | Log in, set cookies |
| POST | /auth/refresh | Refresh cookie | Rotate tokens |
| POST | /auth/logout | Any | Revoke refresh token |
| POST | /auth/forgot-password | Public | Email reset link |
| POST | /auth/reset-password | Reset token | Set new password |
| GET | /auth/me | Any | Current user and their weddings |
| POST | /weddings | Any | Create wedding, seed default events and categories |
| PATCH | W | A | Edit couple names and welcome message |
| GET | W/dashboard | A | Home screen summary |
| GET, POST | W/invites | A | List, create member invites |
| POST | /invites/:token/accept | Invite token | Join a wedding |
| DELETE | W/members/:userId | A | Remove member |
| GET, POST | W/events | A, M (own) | List, create events |
| PATCH, DELETE | E | A | Edit, archive event |
| POST | E/notify-update | A | Email "updated details" to invited households |
| PUT | E/managers | A | Set managers for an event |
| GET, POST | E/tasks | A, M | List tasks; create (A only) |
| PATCH | W/tasks/:taskId | A, M (assignee) | Edit task (A) or status (M) |
| GET, POST | W/households | A | Master guest list |
| PATCH, DELETE | W/households/:hid | A | Edit, archive household |
| GET, POST | E/guests | A, M | Event guest list; add household to event with headcount |
| PATCH | E/guests/:hid | A, M | Change headcount or set RSVP on guest's behalf |
| POST | W/households/:hid/regenerate-link | A | New invite token |
| POST | W/invitations/send | A | Email invites to chosen households |
| GET | W/vendors | A, M | Vendor list (names, phones) |
| POST, PATCH | W/vendors(/:vid) | A | Create, edit, archive vendors |
| GET, POST | E/bookings | A, M | Event bookings with paid and balance (M: no payer); add booking |
| GET, POST | W/bookings | A | All bookings, incl. General; add General booking |
| PATCH | W/bookings/:bid | A | Edit booking, writes audit log |
| GET, POST | W/bookings/:bid/payments | A, M (own event) | List payments; add payment |
| PATCH | W/payments/:pid | A | Edit payment or set payer, writes audit log |
| POST | W/bookings/:bid/void, W/payments/:pid/void | A | Void with reason |
| POST | W/bookings/:bid/flag, W/payments/:pid/flag | M (own entry) | Flag as wrong |
| GET | W/bookings/:bid/audit | A | Audit history of a booking and its payments |
| GET | W/reports/finance | A | Totals by category, event, vendor and payer; upcoming balances |
| GET, POST | W/categories | A | List, add categories |
| POST | W/uploads/sign | A, M, P | Signed Cloudinary params (photos or receipts) |
| GET, POST | E/photos | A, M, P | List; save metadata after upload (A, P) |
| POST | E/photos/approve | A | Approve selected photos |
| DELETE | E/photos/:pid | A | Remove photo from Cloudinary and DB |
| POST | W/thank-you | A | Email thank-you to all households |
| GET | /public/invite/:token | G | Household, events, RSVPs, stream links |
| POST | /public/invite/:token/rsvp | G | Submit RSVP per event (once) |
| GET | /public/invite/:token/events/:eid/photos | G | Approved photos |
| GET | /public/invite/:token/events/:eid/photos.zip | G | Redirect to Cloudinary zip URL |
| GET | /cron/reminders | Cron secret | Daily vendor due-date emails; clean old rate-limit rows |

List endpoints support `?page=` and `?limit=` (default 50).

## Key flows

Four flows carry most of the design risk. Each runs in a straight line.

**Photo upload (direct to Cloudinary)**

1. Admin or photographer picks files. The client asks `POST W/uploads/sign` for a signature, scoped to folder `weddings/{wid}/events/{eid}`.
2. The browser uploads each file straight to Cloudinary. Photos never pass through our serverless function.
3. For each upload, the client sends the returned `public_id` to `POST E/photos`. The row is saved as `pending`.
4. Admin selects photos and calls `POST E/photos/approve`.
5. Guests get display URLs built with Cloudinary transformations (`w_1600,q_auto,f_auto`) and an original URL for download.
6. Zip: the server asks Cloudinary's archive API for a zip URL of approved photos in that folder, and redirects the guest to it.

Receipts use the same signing endpoint with a `receipts/` folder.

**Booking and payment edit, with audit**

1. Admin sends `PATCH W/bookings/:bid` or `PATCH W/payments/:pid` with changed fields.
2. The service opens one Prisma transaction: read the current row, compute changed fields, update the row, insert one `finance_audit_log` row per changed field.
3. If any step fails, nothing is saved. Void works the same way, writing an audit row with `action = VOID`.
4. Creating a booking or payment (by a manager or admin) also writes a `CREATE` audit row, so the log is complete from the start.
5. Managers pick a vendor from the admin-maintained list; they cannot create vendors.

**Guest RSVP**

1. Guest opens `/invite/:token`; the client calls `GET /public/invite/:token`.
2. The page lists invited events, each showing open, closed (within 36 hours of start), or already answered.
3. Guest submits `POST /public/invite/:token/rsvp` with answers per event.
4. The server rejects events that are closed or already answered, and saves the rest with `rsvp_by = guest`.

**Daily reminder job**

1. Vercel Cron calls `GET /api/cron/reminders` once a day; the route checks the `CRON_SECRET` header.
2. It finds unvoided bookings with a balance due (total minus unvoided payments) and `next_due_date` within the next 3 days.
3. It groups them by wedding and sends one summary email to each wedding's admins.
4. It deletes `rate_limits` rows older than a day.

## Environments, deployment and CI

Three environments, each with its own Neon database branch and its own secrets.

| Environment | Runs where | Database | Deploys when |
| --- | --- | --- | --- |
| Local | Your machine (Vite + Express dev server) | Neon `dev` branch | — |
| Preview | Vercel preview URL | Neon `preview` branch | Every pull request |
| Production | Vercel production URL | Neon `main` branch | Merge to `main` |

**Environment variables:** `DATABASE_URL` (pooled), `DIRECT_URL` (for migrations), `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLOUDINARY_*`, `RESEND_API_KEY`, `APP_URL`, `CRON_SECRET`. Kept in Vercel settings and a local `.env`, never committed.

**CI (GitHub Actions)** runs on every push and pull request:

1. Install dependencies.
2. Lint (ESLint) and type-check (`tsc --noEmit`).
3. Run tests against a throwaway Postgres container.
4. If all pass, Vercel deploys (preview for pull requests, production for `main`).

Prisma migrations run with `prisma migrate deploy` as part of the production build.

## Security, free-tier limits and testing

**Security**

- `helmet` for secure HTTP headers; CORS limited to the app's own domain.
- Rate limiting on `/auth/*` (login, forgot password) and `/public/*` (guest links).
- Every request body validated with Zod; unknown fields rejected.
- Uploads: only signed, folder-scoped Cloudinary uploads; images for photos, images or PDF for receipts.
- Cookies `httpOnly`, `secure`, `sameSite=lax`; state-changing requests only via POST, PATCH, PUT, DELETE.

Vercel functions don't share memory between requests, so the rate limiter needs a shared store. For v1, a small Postgres table of request counts per key and minute is enough; no Redis needed.

**Free-tier guardrails**

- Bulk emails go out in batches, with a pause between batches, to stay under Resend's daily cap.
- Each album has a photo cap; uploads beyond it are refused with a clear message.
- Photos are resized on upload (longest edge capped) to save Cloudinary storage.
- Serverless requests stay short: no image processing or zipping on our server.

**Testing**

| Layer | What | Tool |
| --- | --- | --- |
| Unit | Service rules: RSVP cutoff, finance audit diff, balance due, permission helpers, paise maths | Vitest |
| Integration | API routes against a real test database: each role hits each protected route | Vitest + Supertest |
| Manual | Guest page on a phone, email templates, Cloudinary uploads | — |

The most valuable tests are the permission matrix from the PRD, run as integration tests: for every route, check that the allowed roles succeed and everyone else gets 403 or 404.

## Open questions

- [ ] Confirm Cloudinary's archive (zip) API and signed uploads are available on the current free plan, and note its storage and bandwidth limits.
- [ ] Confirm Resend's current free daily and monthly send limits to size the invite batches.
- [ ] Pick the photo cap per album once the Cloudinary limits are known.
- [ ] How many days before a due date should the reminder start? (Assumed 3.)
- [ ] Should the Vercel serverless function region be set to Mumbai (`bom1`) for lower latency in India, and is Neon's nearest region acceptable?
