# دوري روشن

منصة رياضية عربية لمتابعة دوري روشن السعودي، مبنية تدريجيًا على مراحل مع فصل واضح بين بيانات الـAPI والتعديلات اليدوية.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)
- Frontend: React + Vite + Wouter + TanStack Query
- External data foundation: Supabase Auth, PostgreSQL, Storage, and RLS through the connected Supabase integration

## Where things live

- `artifacts/douri-roshan/` — the deployable Arabic RTL web app
- `artifacts/api-server/` — shared API service mounted at `/api`
- `lib/api-spec/openapi.yaml` — source of truth for API contracts
- `lib/db/src/schema/league.ts` — Drizzle representation of the domain schema
- `supabase/migrations/20260904000000_initial_schema.sql` — Supabase schema, RLS, and storage policies
- `docs/phase-1-foundation.md` — Phase 1 implementation notes

## Architecture decisions

- The product is delivered in explicit phases; Phase 1 intentionally stops at foundation and avoids prematurely building public feature screens.
- API contracts remain OpenAPI-first so typed React hooks and server validation can be regenerated consistently.
- Supabase is the source of truth for auth, data, storage, and RLS; the REST connector cannot execute DDL, so the full idempotent SQL migration is kept in-repo for the Supabase SQL editor.
- Sports records carry `source` metadata and manual overrides so later sync jobs cannot erase administrator corrections.

## Product

The target product is an Arabic, RTL, mobile-first companion for Saudi Roshn League fixtures, results, standings, teams, players, statistics, and a live updates timeline. Public browsing requires no account; only admin operations require authenticated role checks.

## User preferences

- Keep all user-facing copy in Arabic and avoid exposing the user's personal name or username in project-visible identifiers.
- Build and present one approved phase at a time, stopping for confirmation before the next phase.

## Gotchas

- The Supabase REST connection is suitable for data access but does not provide SQL DDL execution; keep schema changes in the checked-in migration and apply them through Supabase's SQL editor.
- Never place sports-provider keys or Supabase service keys in frontend code, generated client files, or repository text.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
