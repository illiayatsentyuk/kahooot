# Backend Template

NestJS 11 API for Kvizo. Live quiz games run over socket.io (namespace `/game`) with rooms kept in memory, no database. OpenAPI at `/api`, Vitest, and Biome. The socket protocol is described in `CLAUDE.md` under Game.

Package manager is pnpm. Node.js 20 or newer (NestJS 11). `@types/node` is 22. There is no `.nvmrc`.

## Stack

- **HTTP:** NestJS 11 on Express, global `ValidationPipe` (`class-validator`, `class-transformer`), CORS with credentials
- **Docs:** `@nestjs/swagger`, UI at `http://localhost:3000/api`
- **Data:** PostgreSQL. The `pg` driver is installed; there is no ORM or data layer yet
- **Observability:** `@sentry/nestjs` and `@sentry/profiling-node` (`src/instrument.ts`, `BETTERSTACK_DSN`). `CustomLoggerService` is the Nest logger and adds a Sentry breadcrumb on every log
- **Context:** `nestjs-cls`. Middleware sets `queryId` from `x-request-id`, or a UUID, and the logger prefixes messages with it
- **Tests:** Vitest 5 and Supertest, compiled with SWC
- **Format and lint:** Biome 2.4. `pnpm lint` is `biome check .`; `pnpm lint:fix` writes fixes

`GET /` returns `Hello World!`.

## Setup

```bash
pnpm install
```

Create a gitignored `.env` in this directory. There is no `.env.example` in the repo.

Variables the app reads:

| Variable | Purpose |
| --- | --- |
| `PORT` | Listen port (default `3000`) |
| `APP_ENV` | `development` by default |
| `FRONTEND_URL` | Default `http://localhost:5173` |
| `BETTERSTACK_DSN` | Sentry / Better Stack DSN |
| `APP_LOGGER_LEVEL` | Logger levels |
| `APP_LOGGER_EXCLUDED_CONTEXT` | Contexts the logger drops |
| `APP_LOGGER_INCLUDED_CONTEXT` | When set, only these contexts are logged |

## Scripts

```bash
pnpm start:dev      # watch mode
pnpm start:debug    # watch + debugger
pnpm start:prod     # node dist/main
pnpm build

pnpm lint           # biome check .
pnpm lint:fix       # biome check . --write
pnpm format         # prettier (Biome is the configured formatter)

pnpm test           # unit
pnpm test:watch
pnpm test:cov
pnpm test:e2e       # vitest.config.e2e.ts
```

## Layout

```
src/main.ts                  # bootstrap
src/app.module.ts            # SentryModule, controller, service
src/instrument.ts            # Sentry.init
src/config/                  # app config and Swagger document
src/logger/                  # Nest logger with Sentry breadcrumbs
test/app.e2e-spec.ts
```

Unit specs live next to source (`src/**/*.spec.ts`). The e2e Vitest config includes `tests/**/*.e2e-spec.ts`. The scaffold file `test/app.e2e-spec.ts` is outside that glob, so `pnpm test:e2e` skips it until it is moved under `tests/`.

## Agent guidance

| Path | Purpose |
| --- | --- |
| `CLAUDE.md` | Instructions for Claude Code: commands, runtime, database, tests, style |
| `AGENTS.md` | The same instructions for other coding agents |
| `.agents/skills/nestjs-expert` | NestJS module, DI, and testing guidance |
| `.agents/skills/supabase-postgres-best-practices` | Postgres performance rules (the database is PostgreSQL; Supabase hosting is not required) |
