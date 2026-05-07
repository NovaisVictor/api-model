FROM oven/bun:1.3 AS build

WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY ./src ./src
COPY drizzle.config.ts tsconfig.json ./

RUN bun build --compile --target bun --minify-whitespace --minify-syntax \
  --outfile server src/index.ts

RUN bun build --compile --target bun --minify-whitespace --minify-syntax \
  --outfile migrate src/database/migrate.ts

RUN bun build --compile --target bun --minify-whitespace --minify-syntax \
  --outfile seed src/seed.ts

FROM debian:12-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends curl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

RUN addgroup --system app && adduser --system --ingroup app app

COPY --from=build /app/server  ./server
COPY --from=build /app/migrate ./migrate
COPY --from=build /app/seed    ./seed
COPY --from=build /app/src/database/migrations ./src/database/migrations

RUN chown -R app:app /app
USER app

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -f "http://localhost:${PORT:-8080}/health" || exit 1

CMD ["sh", "-c", "./migrate && ./seed && ./server"]
