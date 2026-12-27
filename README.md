# Make My Marriage

Make My Marriage is a web app where an Indian couple runs their whole multi-event wedding (haldi, mehendi, sangeet, wedding and reception) from one place: events and tasks, guests and RSVPs, a finance tracker with a full audit trail, and photo sharing. Family managers see only the events they run, and each guest household gets one private link, with no login. It is a course project (Namaste AI) and portfolio piece, built entirely on free tiers.

## Prerequisites

- Node.js 24 or later (`.nvmrc`), which includes npm

## Getting started

```sh
npm install
```

Copy `.env.example` to `.env` and fill in the values once you need the database, email or uploads. Never commit `.env`.

## Commands

Run these from the repo root.

| Command                                  | What it does                               |
| ---------------------------------------- | ------------------------------------------ |
| `npm install`                            | Install all workspaces                     |
| `npm run dev`                            | Run client, server and the shared watcher  |
| `npm run build`                          | Build every workspace                      |
| `npm run lint`                           | Lint the whole repo with ESLint            |
| `npm run typecheck`                      | Type-check every workspace                 |
| `npm test`                               | Run every workspace's tests                |
| `npm run format` / `format:check`        | Format with Prettier, or only check        |
| `npm run db:migrate` / `seed` / `studio` | Prisma commands (coming with the database) |

## Structure

- `client/`: React app
- `server/`: Express API and Prisma schema
- `shared/`: Zod schemas, types and helpers used by both
- `docs/`: product, API, database and design docs, the source of truth
