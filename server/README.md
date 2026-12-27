# @mmm/server

The Express 5 API for Make My Marriage, served under `/api/v1`. Endpoints are specified in [docs/api-design.md](../docs/api-design.md), and the architecture in [docs/system-design.md](../docs/system-design.md).

## Running it

1. Copy `.env.example` to `.env` in this folder and fill it in. The server stops at startup and names any variable that is missing or invalid.
2. Run `npm run dev` from the repo root.
3. Open <http://localhost:3000/api/v1/health>.

## Database

PostgreSQL on Neon, through Prisma 7. The tables are explained in [docs/database-design.md](../docs/database-design.md). `docs/schema.prisma` and `prisma/schema.prisma` must stay identical.

The app connects with `DATABASE_URL` (pooled) and migrations with `DIRECT_URL`. To use a plain Postgres instead of Neon, set `DB_DRIVER=pg` and point both URLs at it.

- **Changing the schema:** edit both copies, then run `npm run db:migrate -- --name what_changed`. Add `--create-only` to edit the SQL before it is applied.
- **The Prisma client** is generated into `src/generated/` by `npm install` and `db:migrate`, and isn't committed.
- **Demo data:** set `SEED_USER_PASSWORD` in `.env`, then run `npm run db:seed`.
- **Tests** ignore `.env`. Database tests are skipped unless `DATABASE_URL` is set in the shell; use a throwaway database.

Money is `BigInt` in Prisma and a number in JSON. `ok`, `created` and the error handler convert it.

## Structure

| Path              | What it holds                                                               |
| ----------------- | --------------------------------------------------------------------------- |
| `src/app.ts`      | `createApp()`: middleware order and module routes. Doesn't listen           |
| `src/index.ts`    | Starts the app on `PORT` for local development                              |
| `src/config/`     | `env`, the validated environment variables. Use it instead of `process.env` |
| `src/lib/`        | `prisma` (the only client), `AppError`, `ok` / `created`, `validate`        |
| `src/middleware/` | Middleware shared by all modules, including the 404 and error handlers      |
| `src/modules/`    | One folder per module                                                       |

## Module pattern

Each module is a folder in `src/modules/` with two files:

- **`routes.ts`** validates the request, calls one service function and sends the result. It holds no business rules.
- **`service.ts`** holds the business rules and the Prisma calls. It knows nothing about `req` or `res`. Every query on wedding data filters by `weddingId`.

Modules call each other only through service functions. Tests sit next to the code as `*.test.ts`.

To add a module, create the folder and register its router in `src/app.ts`. For example, a simplified tasks module:

```ts
// src/modules/tasks/routes.ts
export const taskRoutes = Router({ mergeParams: true });

taskRoutes.get(
  "/",
  validate({ params: weddingParams, query: paginationQuery }),
  async (_req, res) => {
    const { params, query } = res.locals;
    const { tasks, total } = await listTasks(params.weddingId, query);
    ok(res, tasks, { ...query, total });
  },
);

// src/app.ts
api.use("/weddings/:weddingId/tasks", taskRoutes);
```

### Validating input

`validate({ body, query, params })` takes Zod schemas, from `@mmm/shared` when the client needs them too. Read the parsed values from `res.locals`, where they are typed. Don't read `req.body` or `req.query` in a route: they are unparsed.

### Sending responses

| Case   | Call                                     | Result                |
| ------ | ---------------------------------------- | --------------------- |
| Read   | `ok(res, data)`                          | 200, `{ data }`       |
| List   | `ok(res, items, { page, limit, total })` | 200, `{ data, meta }` |
| Create | `created(res, data)`                     | 201, `{ data }`       |

### Errors

Throw `new AppError(code, message, details?)` with a code from `@mmm/shared`. The message is shown to the user. Express 5 catches errors from async handlers, so routes need no `try`/`catch`. The error handler turns everything into the error envelope:

| Thrown                         | Response                                              |
| ------------------------------ | ----------------------------------------------------- |
| `AppError`                     | Its own code, status, message and details             |
| `ZodError`                     | 400 `VALIDATION_FAILED`, with `details.fields`        |
| Malformed or oversized request | 400 `VALIDATION_FAILED`                               |
| Anything else                  | 500 `INTERNAL`, generic message. Full error is logged |
