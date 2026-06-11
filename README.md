# Station Transfer Events API

A modular TypeScript Express API with feature-module architecture, SQLite via Drizzle ORM, and tooling managed through mise.

## Prerequisites

- [mise](https://mise.jdx.dev) installed on your system (or [bun](https://bun.sh) directly, or Docker)

If you run `make run` or `make test` without bun installed, the scripts print install instructions for macOS, Ubuntu, and Windows.

## Running

### Local

```bash
mise install     # installs bun via mise (first time only)
bun install      # installs npm dependencies (first time only)

make run         # or ./scripts/run.sh
make test        # or bun run test
```

The server starts on `http://localhost:3000` by default. Set `PORT` in your environment to change this.

### Docker

```bash
docker compose up --build              # or: make docker-up
docker compose run --rm app test       # or: make docker-test
```

SQLite data persists in the `sqlite-data` Docker volume across container restarts.

## Available Scripts

| Command | Action |
|---|---|
| `bun run dev` | Start with file watching (`bun --watch src/index.ts`) |
| `bun run start` | Run production startup (`bash scripts/run.sh`) |
| `bun run test` | Run tests (`bun test --preload ./tests/setup.ts`) |
| `bun run typecheck` | Type-check without emitting (`tsc --noEmit`) |
| `bun run db:generate` | Generate Drizzle migration from schema changes |
| `bun run db:migrate` | Apply pending Drizzle migrations |

## Project Structure

```
src/
├── config/              Environment configuration
├── database/            SQLite connection, schema, migrations
├── middleware/          Express middleware (validation, errors)
├── modules/
│   ├── stations/        Station summary module (routes, controllers/, services/, stores/)
│   └── transfer-events/ Transfer event module (routes, controllers/, services/, stores/)
├── openapi/             OpenAPI document aggregation
├── routes/              Mounts module routers and docs
├── shared/
│   └── types/           Cross-cutting types (ApiResponse, errors)
├── utils/               Response helpers
├── container.ts         Composition root (wires feature modules)
├── app.ts               Express app setup
└── index.ts             Server entry point

tests/
├── setup.ts                      Test bootstrap (in-memory SQLite)
├── transfers.test.ts             Batch insert, idempotency, validation
├── station-summary.test.ts       Summary correctness, out-of-order arrival
├── sqlite-concurrency.test.ts    Concurrent POSTs over HTTP (sqlite driver)
└── in-memory-concurrency.test.ts Concurrent inserts (memory driver)
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/transfers` | Batch-insert transfer events with idempotency |
| `GET` | `/api/stations/:station_id/summary` | Station transfer summary |
| `GET` | `/api/docs` | Swagger UI (interactive API docs) |
| `GET` | `/api/openapi.json` | OpenAPI 3.0 specification (JSON) |

All routes live under a shared `/api` prefix; the endpoint paths otherwise match the spec (`POST /transfers`, `GET /stations/{station_id}/summary`).

## API Examples (curl)

Batch-insert transfer events:

```bash
curl -s -X POST http://localhost:3000/api/transfers \
  -H 'Content-Type: application/json' \
  -d '{
    "events": [
      {
        "event_id": "evt-1",
        "station_id": "S1",
        "amount": 100.5,
        "status": "approved",
        "created_at": "2026-02-19T10:00:00Z"
      },
      {
        "event_id": "evt-2",
        "station_id": "S1",
        "amount": 200,
        "status": "pending",
        "created_at": "2026-02-19T11:00:00Z"
      }
    ]
  }'
```

```json
{ "success": true, "data": { "inserted": 2, "duplicates": 0 } }
```

Re-sending the same payload is idempotent:

```json
{ "success": true, "data": { "inserted": 0, "duplicates": 2 } }
```

Get a station's reconciliation summary:

```bash
curl -s http://localhost:3000/api/stations/S1/summary
```

```json
{
  "success": true,
  "data": {
    "station_id": "S1",
    "events_count": 2,
    "total_approved_amount": 100.5
  }
}
```

Validation failure (whole batch rejected, HTTP 400):

```bash
curl -s -X POST http://localhost:3000/api/transfers \
  -H 'Content-Type: application/json' \
  -d '{ "events": [{ "event_id": "evt-3", "station_id": "S1", "amount": -1, "status": "approved", "created_at": "not-a-date" }] }'
```

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "path": ["events", 0, "amount"], "message": "amount must be a non-negative number" },
    { "path": ["events", 0, "created_at"], "message": "created_at must be a valid ISO8601 datetime" }
  ]
}
```

## API Documentation

OpenAPI 3.0 spec is generated from Zod schemas in each module's `*.openapi.ts` files and aggregated in `src/openapi/document.ts`.

- **Swagger UI**: `GET /api/docs` (with the server running)
- **OpenAPI JSON**: `GET /api/openapi.json`

## Architecture

Each feature module is a vertical slice:

```
Routes → Controller → Service → Store → Database (Drizzle + SQLite)
```

Within a module (e.g. `modules/transfer-events/`):

- **Routes / schema**: Zod schemas and `validate` middleware normalize HTTP input before controllers run
- **Controller**: Maps HTTP requests/responses only; no database imports
- **Service**: Business rules and orchestration; depends on store interfaces only
- **Stores**: Persistence; implement a module-specific store interface (SQLite via Drizzle or in-memory Map)

Shared infrastructure stays at the top level:

- **`middleware/`**, **`utils/`**, **`database/`** — cross-cutting Express and persistence concerns
- **`shared/types/`** — `ApiResponse`, `NotFoundError`, and other API-wide types
- **`container.ts`** — composes feature modules via `createTransferEventsModule()` (and future modules)
- **`routes/index.ts`** — `createRoutes(deps)` mounts module routers only; no per-route dependency wiring
- **`app.ts`** — `createApp(deps?)` builds an Express app from injected dependencies (defaults to `createAppDependencies()`), so tests can pass fake stores

Request shape validation (required fields, non-negative amounts, ISO8601 timestamps, trimming) lives at the HTTP boundary in Zod—not duplicated in services.

To add a new domain, create `src/modules/<name>/` with the same shape and register it in `container.ts` and `routes/index.ts`.

### Error Handling: Batch Insert (POST /api/transfers)

The batch insert endpoint validates the **entire payload** at the HTTP boundary with Zod:

- **Payload validation**: If the request body is missing `events`, has an empty array, exceeds 1000 items, or any event has invalid structure/types, the entire request is rejected with HTTP 400. No events are inserted.
- **Status values**: any non-empty `status` string is accepted; input is trimmed and lowercased before storage (so `" APPROVED "` is stored as `approved`). Known statuses (`approved`, `pending`, `rejected`) exist as code constants only; the summary endpoint sums `total_approved_amount` over events whose normalized status is `approved`.
- **Amounts**: `amount` is accepted and returned as a decimal number, but stored internally as integer cents to avoid floating-point drift when summing.
- **Timestamps**: `created_at` must be a full ISO8601 datetime with an explicit timezone — `Z` or an offset like `+02:00` both work. Date-only or zone-less values are rejected to avoid ambiguity about which timezone the external system meant.
- **Partial accept (duplicates only)**: When all events pass validation, duplicates are handled idempotently — existing `event_id`s are skipped and counted, new ones are inserted.
- **Response shape**:
  ```json
  {
    "success": true,
    "data": {
      "inserted": 5,
      "duplicates": 2
    }
  }
  ```
- **Status code**: HTTP 200 for all successful batch processing (including when all events are duplicates).
- **Max batch size**: Limited to 1000 events per request. Exceeding this returns HTTP 400.
- **Idempotency**: Events are deduplicated by `event_id` (primary key).
  Existing events are never overwritten. Duplicates within the same request
  are also detected (first wins).
- **Concurrency safety**: SQLite's `INSERT OR IGNORE` semantics via
  Drizzle's `onConflictDoNothing()`. SQLite serializes write operations,
  preventing double-inserts from concurrent requests. For
  `STORE_DRIVER=memory`, writes are serialized via a module-level async
  mutex on the shared in-memory `Map`, providing the same at-most-once
  `event_id` guarantee. Summary reads are not locked; they may be briefly
  stale but never double-count the same event.
- **Tradeoff**: the SQLite store does a select-then-insert (one extra read
  per batch) so duplicate counts are accurate, while `ON CONFLICT DO
  NOTHING` remains the actual correctness guarantee under races. A pure
  insert-and-count-changes approach would skip the read but the unique
  constraint alone is what prevents double-inserts either way.

## Tech Stack

- **Runtime**: bun 1.3
- **Framework**: Express 4.x
- **Database**: SQLite via Drizzle ORM (`bun:sqlite` driver)
- **Validation**: Zod 4.x
- **Language**: TypeScript 5.x
- **Testing**: bun test

### Why Drizzle (vs e.g. Prisma)

Drizzle was chosen so the project works out of the box with no setup steps on the reviewer's side:

- **No codegen**: the schema is plain TypeScript and the typed query builder comes straight from `bun install`. Prisma needs a `prisma generate` step (plus query-engine binaries) before the client exists — one more moving part that can fail on frozen or offline installs.
- **Migrations apply themselves**: migrations are committed SQL files in `drizzle/`, applied programmatically on first database access via drizzle-orm's `migrate()` (`src/database/migrate.ts`). `bun install && make run` (or `docker compose up`) yields a created, migrated database with no separate migrate command. Prisma applies migrations through its CLI (`prisma migrate deploy`), so startup would have to shell out or the reviewer would run an extra command.
- **Native bun driver**: Drizzle sits directly on bun's built-in `bun:sqlite` — no extra database driver or engine to download.

`drizzle-kit` is only a dev-time dependency for generating new migration files; it is never needed just to run the app or tests.

## Storage

Set `STORE_DRIVER` to choose the transfer event store backend. To add a new backend, register a factory in [`src/modules/transfer-events/stores/transfer-event-store.factory.ts`](src/modules/transfer-events/stores/transfer-event-store.factory.ts).

| Value | Behavior |
|---|---|
| `sqlite` (default) | Persistent SQLite file at `DB_PATH` via Drizzle ORM |
| `memory` | Ephemeral in-process Map; data is lost on restart; no DB file or migrations |

```bash
STORE_DRIVER=memory bun run dev   # ephemeral, no DB file
bun run dev                       # SQLite file at DB_PATH (default)
```

Note: tests set `DB_PATH=:memory:` which still uses the **sqlite** driver with an in-memory SQLite database via Drizzle. That is different from `STORE_DRIVER=memory`, which bypasses SQLite entirely.

## Database

Table definitions live in `src/database/tables/` and are composed in `src/database/schema.ts`. Migrations live in `drizzle/` and are applied programmatically on startup via `src/database/migrate.ts`.

To reset the database, delete `./data/station_transfer.db` and restart the server.

After changing the schema, run `bun run db:generate` to create a new migration, then restart the server to apply it.
