# Deckbound API

[![CI](https://github.com/hearty22/deckbound-api/actions/workflows/ci.yml/badge.svg)](https://github.com/hearty22/deckbound-api/actions/workflows/ci.yml)

Fastify + TypeScript API for **Deckbound**, the blackjack roguelite where the deck is your life.

The API owns sessions, run submission, replay validation, and the leaderboard. It never trusts the score sent by the client: it replays the run log with the same engine version and rejects any mismatch.

## Endpoints

| Method | Path               | Description                                                 |
| ------ | ------------------ | ----------------------------------------------------------- |
| GET    | `/api/health`      | Service and database status                                 |
| GET    | `/api/engine`      | Deals a deterministic blackjack hand with the shared engine |
| GET    | `/api/run`         | Starts a deterministic run and returns the first hand       |
| POST   | `/api/session`     | Creates or reuses a player and returns a JWT                |
| POST   | `/api/runs`        | Submits a finished run for replay and storage               |
| GET    | `/api/leaderboard` | Top 20 runs for the current engine version                  |

## Stack

- Fastify 5
- TypeScript
- `@fastify/cors`, `@fastify/jwt`, `@fastify/rate-limit`
- Drizzle ORM + Postgres (Neon in production)
- Zod validation
- Vercel serverless for production
- Docker for local Postgres and staging

## Engine dependency

```json
"@hearty22/deckbound-engine": "github:hearty22/deckbound-engine#v0.8.0"
```

## Database

Local development uses Docker:

```bash
docker run -d --name deckbound-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=deckbound \
  -e POSTGRES_DB=deckbound \
  -p 55432:5432 \
  postgres:16
```

`.env`:

```bash
DATABASE_URL=postgres://postgres:deckbound@localhost:55432/deckbound
JWT_SECRET=local-dev-secret-change-me
CORS_ORIGIN=http://localhost:5173,http://localhost:4175,https://deckbound-game.vercel.app
```

Apply migrations:

```bash
pnpm db:migrate
```

## Development

```bash
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

The API listens on `http://localhost:3001`.

## Checks

```bash
pnpm format:check
pnpm typecheck
pnpm lint
pnpm db:migrate
pnpm test
pnpm build
```

The tests need a Postgres database. CI starts one as a service and runs the migrations before the suite.

## Replay validation

`POST /api/runs` receives:

```json
{
  "log": {
    "version": 1,
    "seed": "run-...",
    "engineVersion": "0.6.0",
    "actions": [
      { "type": "enter" },
      { "type": "choose", "roomId": "r2c1" },
      { "type": "event", "optionId": "accept" }
    ]
  },
  "score": 351
}
```

The API:

1. Checks the engine version.
2. Runs `replayRun(log)` with the shared engine.
3. Rejects active runs, invalid logs, and score mismatches.
4. Stores the run once per player and seed.

## Deploy

**Production:** [deckbound-api.vercel.app](https://deckbound-api.vercel.app)

Vercel detects `api/[...path].ts` and wraps the Fastify instance. The API project is deployed with the Vercel CLI. Required environment variables:

- `DATABASE_URL`: Neon pooled connection string.
- `JWT_SECRET`: a long random string.
- `CORS_ORIGIN`: comma-separated allowed origins.

## Documentación

- [Deckbound docs](https://github.com/hearty22/deckbound-docs)
- [Motor](https://github.com/hearty22/deckbound-engine)
- [Web](https://github.com/hearty22/deckbound)

## Licencia

MIT.
