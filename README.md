# Deckbound API

[![CI](https://github.com/hearty22/deckbound-api/actions/workflows/ci.yml/badge.svg)](https://github.com/hearty22/deckbound-api/actions/workflows/ci.yml)

Fastify + TypeScript API for **Deckbound**, the poker roguelite where the deck is your life.

Current scope: health check, engine smoke endpoint, and a deterministic run demo. Sessions, run submission, replay validation, and leaderboard come next.

## Endpoints

| Method | Path          | Description                                           |
| ------ | ------------- | ----------------------------------------------------- |
| GET    | `/api/health` | Service status                                        |
| GET    | `/api/engine` | Evaluates a deterministic hand with the shared engine |
| GET    | `/api/run`    | Starts a deterministic run and returns the first hand |

## Stack

- Fastify 5
- TypeScript
- `@fastify/cors`, `@fastify/jwt`, `@fastify/rate-limit`
- Drizzle + Neon Postgres (phase 5)
- Vercel serverless for production
- Docker for staging and self-hosting (phase 7)

## Engine dependency

```json
"@hearty22/deckbound-engine": "github:hearty22/deckbound-engine#v0.3.1"
```

The API replays runs with the same engine the client uses.

## Development

```bash
pnpm install
cp .env.example .env
pnpm dev
```

The API listens on `http://localhost:3001`.

## Checks

```bash
pnpm format:check
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Deploy

Vercel detects the `api/[...path].ts` function and wraps the Fastify instance. Required environment variables:

- `CORS_ORIGIN`: the Netlify site URL.
- `JWT_SECRET`: a long random string.
- `DATABASE_URL`: Neon connection string (phase 5).

## Documentación

- [Deckbound docs](https://github.com/hearty22/deckbound-docs)
- [Motor](https://github.com/hearty22/deckbound-engine)
- [Web](https://github.com/hearty22/deckbound)

## Licencia

MIT.
