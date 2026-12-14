# CLAUDE.md

Claude Code reads this file when working in **Backend Template**, a NestJS API starter. The same instructions are in `AGENTS.md` for other agents. If the two diverge, trust the repository (this file, `package.json`, and `src/`) over either doc.

Exact dependency versions live in `package.json`. Package manager is **pnpm** (`pnpm-lock.yaml`). There is no `engines` field and no `.nvmrc`; NestJS 11 expects Node.js 20 or newer. `@types/node` is 22.

## Stack

| Area | Choice |
| --- | --- |
| Runtime | Node.js 20+ |
| Framework | NestJS 11 (`@nestjs/common`, `@nestjs/core`, `@nestjs/platform-express`) |
| Language | TypeScript 5.7 (`target` ES2023, `module` `nodenext`) |
| Config | `@nestjs/config` 4, plus `dotenv` in `src/main.ts` |
| HTTP validation | `class-validator` 0.15 and `class-transformer` 0.5, global `ValidationPipe` |
| API docs | `@nestjs/swagger` 11, UI at `/api` |
| Database | PostgreSQL via Prisma 7 (`prisma` and `@prisma/client` 7.8) and `pg` |
| Driver | `@prisma/adapter-pg` (Prisma 7 requires a driver adapter) |
| Request context | `nestjs-cls` 7 (installed; not registered on `AppModule` yet) |
| Errors and traces | `@sentry/nestjs` and `@sentry/profiling-node` (Better Stack DSN) |
| Unit and e2e tests | Vitest 5, `@nestjs/testing`, Supertest, SWC via `unplugin-swc` |
| Format and lint | Biome 2.4 (`biome check`) |

## Commands

```bash
pnpm install

pnpm start:dev       # nest start --watch
pnpm start:debug     # nest start --debug --watch
pnpm start           # nest start
pnpm start:prod      # node dist/main
pnpm build           # nest build

pnpm lint            # biome check .
pnpm lint:fix        # biome check . --write
pnpm format          # prettier --write "src/**/*.ts" "test/**/*.ts"

pnpm test            # vitest run (unit)
pnpm test:watch      # vitest
pnpm test:cov        # vitest run --coverage
pnpm test:debug      # vitest --inspect-brk --no-file-parallelism
pnpm test:e2e        # vitest run --config ./vitest.config.e2e.ts

pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec prisma studio
```

Run one unit file with `pnpm exec vitest run src/app.controller.spec.ts`. Filter by name with `-t "should return"`.

## Layout

```
prisma/schema.prisma          # PostgreSQL datasource; no models yet
prisma.config.ts              # Prisma 7 config; datasource URL is DIRECT_URL
src/main.ts                   # bootstrap: CORS, ValidationPipe, Swagger, listen
src/app.module.ts             # root module (SentryModule, AppController, AppService)
src/app.controller.ts
src/app.service.ts
src/instrument.ts             # Sentry.init (not imported by main.ts yet)
src/config/app.config.ts      # registerAs("app"): port, APP_ENV, FRONTEND_URL
src/config/swagger.config.ts  # OpenAPI document builder
src/logger/                   # CustomLoggerService + Sentry breadcrumbs
test/app.e2e-spec.ts          # scaffold e2e (see Testing)
biome.json
vitest.config.ts
vitest.config.e2e.ts
nest-cli.json                 # sourceRoot: src
tsconfig.json
```

Feature code belongs under `src/`. Nest file names stay kebab-case with the usual suffix: `*.module.ts`, `*.controller.ts`, `*.service.ts`, `*.spec.ts`, `*.e2e-spec.ts`.

`tsconfig.json` has no `paths`. App code imports with relative paths. Do not add a path alias unless you also declare it in `tsconfig.json` and in both Vitest configs.

## Runtime

`src/main.ts`:

- Loads `.env` with `dotenv`.
- Creates the app with `bufferLogs: true` and `rawBody: true`, then `app.useLogger(CustomLoggerService)`.
- Enables CORS with `origin: true` and `credentials: true`.
- Registers a global `ValidationPipe`: `whitelist`, `forbidNonWhitelisted`, and `transform`.
- Serves Swagger at `/api` from `swaggerConfig()` in `src/config/swagger.config.ts` (Bearer auth scheme `access-token`).
- Listens on `PORT`, or `3000`.

`AppModule` imports `CustomLoggerModule`, `ClsModule`, `ConfigModule`, `SentryModule`, and `PrismaModule`. `GET /` returns `Hello World!`.

`ClsModule` is global. Its middleware stores `queryId` from the `x-request-id` header, or a new UUID. `CustomLoggerService` prefixes log lines with that id.

Sentry setup lives in `src/instrument.ts` (`BETTERSTACK_DSN`, tracing and profiling sample rates `1.0`), imported from `src/main.ts`. Do not commit DSN values or other secrets.

## Logging

`CustomLoggerService` extends Nest's `ConsoleLogger` (Nest 9+ rejects `extends Logger` in `useLogger`). Each call adds a Sentry breadcrumb, then writes the log unless the level or context is filtered.

`CustomLoggerModule` is global. `src/main.ts` calls `app.useLogger(app.get(CustomLoggerService))` with `bufferLogs: true`, so Nest's own logs go through it. Inject `CustomLoggerService` in application classes. `AppExceptionFilter` logs 5xx as errors and other statuses as warnings. `PrismaService` logs connect and disconnect.

Level and context filters come from:

- `APP_LOGGER_LEVEL`
- `APP_LOGGER_EXCLUDED_CONTEXT`
- `APP_LOGGER_INCLUDED_CONTEXT`

`logger.const.ts` reads those through `Utils` in `src/common/services/utils.service.ts`. The logger reads `queryId` and `skipLogs` from `nestjs-cls`.

## Database

Prisma 7, PostgreSQL:

- Generator `prisma-client`, `moduleFormat = "cjs"`, output `generated/prisma` (from `prisma/schema.prisma` that is `../generated/prisma`).
- The connection string is `DIRECT_URL` in `prisma.config.ts`, not a `url` on the datasource block.
- Migrations directory: `prisma/migrations`.
- `@prisma/adapter-pg` and `pg` are installed. There is no `PrismaService` and no models yet. When you add a client, construct it with the driver adapter (`PrismaPg`). `prisma-json-types-generator` is a dev dependency for JSON field types.

Local Prisma MCP for agents is `.agents/mcp.json` (`npx prisma mcp`).

## Environment

`.env` is gitignored. Names the code and Prisma config read:

| Variable | Used by |
| --- | --- |
| `PORT` | `main.ts`, `app.config.ts` (default `3000`) |
| `APP_ENV` | `app.config.ts` (default `development`) |
| `FRONTEND_URL` | `app.config.ts` (default `http://localhost:5173`) |
| `DIRECT_URL` | `prisma.config.ts` |
| `BETTERSTACK_DSN` | `instrument.ts` |
| `APP_LOGGER_LEVEL` | `logger.const.ts` |
| `APP_LOGGER_EXCLUDED_CONTEXT` | `logger.const.ts` |
| `APP_LOGGER_INCLUDED_CONTEXT` | `logger.const.ts` |

## Code style

Biome (`biome.json`) is the formatter. VS Code formats on save and applies Biome fixes.

- Indent: 2 spaces
- Line width: 80
- Quotes: double
- Semicolons: always
- Trailing commas: all
- Arrow parentheses: always
- Line endings: LF
- Bracket spacing: `{ foo }`

`pnpm lint` runs `biome check .` (lint and format check, rules in `biome.json`). `pnpm lint:fix` writes the fixes (`biome check . --write`). `pnpm format` still calls Prettier; there is no Prettier config in the repo. Match Biome when editing.

TypeScript: `strictNullChecks` is on, `noImplicitAny` is off. Biome's `noExplicitAny` rule is an error, so new code should stay typed. `experimentalDecorators` and `emitDecoratorMetadata` are on.

Nest patterns already in the bootstrap:

- Constructor injection with `private readonly`.
- DTOs validated by the global pipe (`class-validator`). Document new body and query types with `@nestjs/swagger` when you add routes.
- Throw Nest HTTP exceptions. This template has no shared error-code catalog.

## Testing

Vitest, `globals: true`, `environment: "node"`, transformed with SWC so decorator metadata works. Use `import`, not `require()`, for modules under test.

| Suite | Config | Include |
| --- | --- | --- |
| Unit | `vitest.config.ts` | `src/**/*.spec.ts`, `tests/unit/**/*.spec.ts` |
| E2E | `vitest.config.e2e.ts` | `tests/**/*.e2e-spec.ts` (`fileParallelism: false`) |

Existing unit specs sit next to source (`src/**/*.spec.ts`) and are picked up by `pnpm test`. The scaffold `test/app.e2e-spec.ts` is outside the e2e include glob (`tests/**/*.e2e-spec.ts`), so `pnpm test:e2e` does not run it until it lives under `tests/`.

Unit tests build a `TestingModule`. E2E tests boot `AppModule` and call it with Supertest. Coverage uses V8 and writes to `coverage/`.

## Agent skills

Load these from `.agents/skills/` when the task matches:

| Skill | Use when |
| --- | --- |
| `nestjs-expert` | Modules, DI, pipes, guards, interceptors, Nest testing, wiring Prisma into Nest |
| `prisma-expert` | Schema, migrations, relations, query shape |
| `supabase-postgres-best-practices` | Postgres query, index, pooling, and schema performance. The app uses PostgreSQL; this skill is the Postgres guide, not a Supabase host requirement |

## Commits

Conventional commits, subject line only, unless the user asks for a body. Commit only when the user explicitly asks to commit.
