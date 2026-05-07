# api-model

Bun + Elysia + Drizzle + BetterAuth backend template.

## Quick start

```bash
# 1. Install deps
bun install

# 2. Copy env vars
cp .env.example .env

# 3. Start local Postgres
make up

# 4. Run migrations
bun run db:generate    # only after schema changes
bun run db:migrate

# 5. Seed admin user + default organization
bun run db:seed

# 6. Start dev server
bun run dev
```

Default seed credentials:
- email: `admin@example.com`
- password: `Admin@2025`

Server runs at `http://localhost:8080`.

## Stack

- **Runtime:** Bun
- **HTTP:** Elysia (with `@elysiajs/openapi`, `@elysiajs/cors`)
- **Auth:** [better-auth](https://better-auth.com) — email/password, 2FA, passkeys, organizations, admin
- **DB:** Drizzle ORM + PostgreSQL
- **Email:** Resend (transactional)
- **Validation:** Zod
- **Tests:** Vitest (co-located unit tests, in-memory repos as test doubles)
- **Lint/format:** Biome

## Patterns

See [`CLAUDE.md`](./CLAUDE.md) for the full architecture, repository pattern, error-handling, and TDD workflow.

Highlights:
- Clean Architecture: `repositories/` interfaces + implementations by data source, `use-cases/` with constructor injection, `http/routes/` calling factories.
- `DomainError` base + centralized `error-handler` plugin (routes only `throw`, mapping lives in one place).
- TDD test-first: `it.todo` → `it` → red → implement → green.
- All identifiers in English.
