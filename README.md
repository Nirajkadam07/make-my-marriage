# Make My Marriage

[![CI](https://github.com/Nirajkadam07/make-my-marriage/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Nirajkadam07/make-my-marriage/actions/workflows/ci.yml)

Make My Marriage is a web app where an Indian couple runs their whole multi-event wedding (haldi, mehendi, sangeet, wedding and reception) from one place: events and tasks, guests and RSVPs, a finance tracker with a full audit trail, and photo sharing. Family managers see only the events they run, and each guest household gets one private link, with no login. It is a course project (Namaste AI) and portfolio piece, built entirely on free tiers.

## Prerequisites

- Node.js 24 (`.nvmrc`), which includes npm

## Getting started

```sh
npm install
```

Copy `server/.env.example` to `server/.env` and fill it in; the API won't start without it. Never commit `.env`.

Then run `npm run dev` and open <http://localhost:5173>. The app sends `/api` requests to the server for you. The "API status" card at <http://localhost:5173/app/home> shows whether the server and database are working.

## Commands

Run these from the repo root.

| Command                           | What it does                                        |
| --------------------------------- | --------------------------------------------------- |
| `npm install`                     | Install all workspaces                              |
| `npm run dev`                     | Run client, server and the shared watcher           |
| `npm run build`                   | Build every workspace                               |
| `npm run lint`                    | Lint the whole repo with ESLint                     |
| `npm run typecheck`               | Type-check every workspace                          |
| `npm test`                        | Run every workspace's tests                         |
| `npm run format` / `format:check` | Format with Prettier, or only check                 |
| `npm run db:generate`             | Regenerate the Prisma client after a schema change  |
| `npm run db:migrate`              | Create and apply migrations in development          |
| `npm run db:deploy`               | Apply existing migrations (production, preview, CI) |
| `npm run db:seed`                 | Add the demo wedding; safe to run twice             |
| `npm run db:studio`               | Browse the data in Prisma Studio                    |

## Deploying

One Vercel project serves both the React app and the API, on the same domain. `vercel.json` holds the build settings, and `api/index.js` runs the Express app as a Vercel Function in Singapore, next to the database.

- **Merging to `main`** deploys to production. **Every pull request** gets its own preview address.
- Each deployment builds the project, then applies new migrations to its own database. If the build fails, the database isn't touched.

To set it up, import the repo in Vercel and keep the root directory as it is. Add these variables **before** the first deployment, with different values for each environment:

| Variable            | Production                              | Preview                       |
| ------------------- | --------------------------------------- | ----------------------------- |
| `DATABASE_URL`      | Neon `production` branch, pooled        | Neon `preview` branch, pooled |
| `DIRECT_URL`        | Neon `production` branch, direct        | Neon `preview` branch, direct |
| `JWT_ACCESS_SECRET` | A new random value                      | Another random value          |
| `APP_URL`           | The production address, with `https://` | The same                      |

The host of a pooled Neon URL contains `-pooler`; the direct one doesn't. Never use a production database URL for Preview, because preview builds run migrations too.

Changing a variable takes effect on the next deployment. `server/.env.example` describes the variables and how to generate the secret. The Cloudinary, email and cron ones aren't used yet.

## Structure

- `api/`: the Vercel Function that runs the server
- `client/`: React app
- `server/`: Express API and Prisma schema
- `shared/`: Zod schemas, types and helpers used by both
- `docs/`: product, API, database and design docs, the source of truth
