# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development server (with watch mode)
bun run dev

# Database migrations
bun run db:generate    # Generate migration files from schema changes
bun run db:migrate     # Apply migrations to database
bun run db:seed        # Seed admin user + default organization (skipped in production)

# Tests
bun run test           # Run Vitest tests once
bun run test:watch     # Run Vitest in watch mode

# Code formatting and linting (Biome)
bunx biome check .           # Check for issues
bunx biome check --write .   # Auto-fix issues
bunx biome format --write .  # Format only
```

## Environment Variables

Required in `.env`:
- `BETTER_AUTH_SECRET` - Secret key for authentication
- `BETTER_AUTH_URL` - Auth service URL
- `APP_URL` - Frontend application URL (used for invite links and trustedOrigins)
- `DATABASE_URL` - PostgreSQL connection string (must start with `postgresql://`)
- `RESEND_API_KEY` - Resend email service API key
- `PUBLIC_API_KEY` - API key for public/macro endpoints
- `PORT` - Server port (default `8080`)

## Architecture

**Runtime:** Bun with Elysia framework (default port 8080)

**Stack:**
- Elysia for HTTP routing with Zod validation
- better-auth for authentication (email/password, 2FA, passkeys, organizations)
- Drizzle ORM with PostgreSQL
- Resend for transactional emails
- Vitest for tests (unit co-located, in-memory repos as test doubles)

**Key directories:**
- `src/database/schema/` - Drizzle table definitions
- `src/database/migrations/` - Generated migration files
- `src/repositories/` - Repository interfaces (contracts) at the root, implementations under subfolders by data source (`drizzle/`, `in-memory/`)
- `src/use-cases/` - Business logic (one folder per entity), with `factories/` to wire concrete repositories into use cases
- `src/use-cases/errors/` - DomainError base + entity-specific error subclasses
- `src/http/routes/` - Elysia routes / controllers grouped by entity
- `src/http/plugins/` - Elysia plugins (better-auth, error-handler, api-key)
- `src/lib/` - Shared utilities

**Naming policy:** all source code, file names, folders, types, and identifiers MUST be in **English**.

**Authentication macros** (defined in `src/http/plugins/better-auth.ts`):
- `auth: true` - Requires authenticated session, provides `user` in handler context
- `authWith2FA: true` - Requires authenticated session with 2FA enabled
- `activeOrg: true` - Requires session + active organization, provides `organization` in handler context

**Database conventions:**
- Schema uses camelCase in TypeScript, snake_case in database
- Primary keys use UUIDv7 via `Bun.randomUUIDv7()`

## Repository architecture

This project uses the **classic Clean Architecture repository pattern** (interface at the root, implementations grouped by data source). Use cases depend exclusively on interfaces — never on concrete implementations.

```
src/
  repositories/
    {entity}.schema.ts                 # Zod row schema + camelCase transform + inferred type
    {entity}.repository.ts             # interface (contract used by use cases)
    drizzle/
      drizzle-{entity}.repository.ts   # internal DB implementation
    in-memory/
      in-memory-{entity}.repository.ts # used in unit tests
  use-cases/
    errors/
      domain-error.ts                  # abstract base, requires `code`
      {entity}-{constraint}-error.ts   # concrete subclasses
    {entity}/
      {use-case}.ts
      {use-case}.spec.ts               # co-located unit test (TDD)
      factories/
        make-{use-case}.ts             # wires the concrete repository into the use case
  http/
    routes/
      {entity}/
        {route}.ts                     # Elysia route, calls the factory
        index.ts                       # barrel exporting an Elysia plugin
```

**Universal rules:**
1. The interface lives at `src/repositories/{entity}.repository.ts` and **never** imports anything from a concrete data source (no `drizzle-orm`, no `postgres`).
2. Implementation file names use the **technology prefix**: `drizzle-{entity}.repository.ts`, `in-memory-{entity}.repository.ts`. Class names follow: `Drizzle{Entity}Repository`, `InMemory{Entity}Repository`.
3. The Zod schema lives next to the interface (`src/repositories/{entity}.schema.ts`) — the inferred type is part of the domain contract.
4. **Use cases receive repositories via constructor injection** (typed as the interface). Routes never instantiate repositories directly — they call a factory.

## Error handling (centralized)

**Pattern:** routes only `throw err` — never `try/catch` of domain errors. The mapping `DomainError → HTTP status` lives in `src/http/plugins/error-handler.ts`:

```ts
function statusFor(error: DomainError): number {
  if (error instanceof ProductNotFoundError) return 404
  if (error instanceof ProductAlreadyExistsError) return 409
  return 400
}
```

**Rule:** every new `DomainError` subclass MUST be imported in `error-handler.ts` and mapped in `statusFor()`. Without that, it silently becomes a 500.

**Subclass naming:** `{Entity}NotFoundError`, `{Entity}AlreadyExistsError`, `{Entity}{Constraint}Error` (e.g. `ProductInUseError`). Each subclass declares `readonly code = 'SCREAMING_SNAKE_CASE'` (e.g. `'PRODUCT_NOT_FOUND'`). Messages in **English**, dev-facing — not user-facing.

Use cases **throw** the error. They never return `null` or `Result<T>` for domain violations.

## Testing (TDD test-first)

Tests are co-located: `{action}.spec.ts` next to `{action}.ts`. The `sut` (System Under Test) is built in `beforeEach` with an in-memory repository as test double.

**Workflow:**
1. List cases as `it.todo('should X')` — happy path, domain errors, edge cases.
2. Promote one `it.todo` to `it` with assertions that fail.
3. Run `bun run test {file}` and see red.
4. Implement the minimum to turn it green.
5. Refactor. Repeat for the remaining `it.todo`s.

Domain-error example:
```ts
it('should throw ProductAlreadyExistsError when SKU conflicts', async () => {
  await expect(sut.execute({ sku: 'duplicated' }))
    .rejects.toBeInstanceOf(ProductAlreadyExistsError)
})
```

## Code Style

Biome enforces: single quotes, semicolons as needed, 2-space indent, 80 char lines.
