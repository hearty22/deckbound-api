import { ENGINE_VERSION, scoreRun } from "@hearty22/deckbound-engine";
import { sql } from "drizzle-orm";
import type { FastifyInstance } from "fastify";
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { getDb } from "../src/db/client.js";
import { buildServer } from "../src/server.js";
import { recordAutoRun } from "./helpers.js";

let app: FastifyInstance | undefined;

beforeAll(async () => {
  await getDb().execute(sql`truncate table players cascade`);
});

beforeEach(() => {
  app = buildServer();
});

afterEach(async () => {
  await app?.close();
  app = undefined;
});

async function session(nickname: string): Promise<string> {
  const response = await app!.inject({
    method: "POST",
    url: "/api/session",
    payload: { nickname },
  });
  expect(response.statusCode).toBe(200);
  const body = response.json() as { token: string };
  return body.token;
}

describe("GET /api/health", () => {
  it("returns the service and database status", async () => {
    const response = await app!.inject({ method: "GET", url: "/api/health" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as { status: string; service: string; db: string };
    expect(body.status).toBe("ok");
    expect(body.service).toBe("deckbound-api");
    expect(body.db).toBe("ok");
  });
});

describe("GET /api/engine", () => {
  it("deals a deterministic blackjack hand with the shared engine", async () => {
    const response = await app!.inject({ method: "GET", url: "/api/engine" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      version: string;
      hand: unknown[];
      total: number;
      damage: number;
    };
    expect(body.version).toBe(ENGINE_VERSION);
    expect(body.hand).toHaveLength(2);
    expect(typeof body.total).toBe("number");
    expect(body.damage).toBeGreaterThan(0);
  });
});

describe("GET /api/run", () => {
  it("starts a deterministic run with a combat hand", async () => {
    const response = await app!.inject({ method: "GET", url: "/api/run" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      summary: { status: string; roomName: string; deckSize: number };
      enemy: { id: string };
      hand: unknown[];
    };
    expect(body.summary.status).toBe("active");
    expect(body.summary.roomName).toBe("Lobby");
    expect(body.summary.deckSize).toBe(24);
    expect(body.enemy.id).toBe("intern");
    expect(body.hand).toHaveLength(2);
  });
});

describe("POST /api/session", () => {
  it("creates a session for a nickname", async () => {
    const token = await session("api-tester");
    expect(token).toBeTruthy();
  });

  it("rejects invalid nicknames", async () => {
    const response = await app!.inject({
      method: "POST",
      url: "/api/session",
      payload: { nickname: "!" },
    });
    expect(response.statusCode).toBe(400);
  });
});

describe("POST /api/runs", () => {
  it("rejects submissions without a token", async () => {
    const { log, run } = recordAutoRun("api-auth-seed");
    const response = await app!.inject({
      method: "POST",
      url: "/api/runs",
      payload: { log, score: scoreRun(run).score },
    });
    expect(response.statusCode).toBe(401);
  });

  it("accepts a valid run and rejects duplicates", async () => {
    const token = await session("api-tester");
    const { log, run } = recordAutoRun("api-run-seed");
    const score = scoreRun(run).score;

    const response = await app!.inject({
      method: "POST",
      url: "/api/runs",
      headers: { authorization: `Bearer ${token}` },
      payload: { log, score },
    });

    expect(response.statusCode).toBe(201);
    const body = response.json() as { run: { score: number; status: string; seed: string } };
    expect(body.run.score).toBe(score);
    expect(body.run.seed).toBe(log.seed);
    expect(["won", "lost"]).toContain(body.run.status);

    const duplicate = await app!.inject({
      method: "POST",
      url: "/api/runs",
      headers: { authorization: `Bearer ${token}` },
      payload: { log, score },
    });
    expect(duplicate.statusCode).toBe(409);
  });

  it("rejects a score mismatch", async () => {
    const token = await session("api-tester");
    const { log, run } = recordAutoRun("api-score-seed");
    const response = await app!.inject({
      method: "POST",
      url: "/api/runs",
      headers: { authorization: `Bearer ${token}` },
      payload: { log, score: scoreRun(run).score + 1 },
    });

    expect(response.statusCode).toBe(422);
    expect((response.json() as { error: string }).error).toBe("Score mismatch");
  });

  it("rejects an engine version mismatch", async () => {
    const token = await session("api-tester");
    const { log, run } = recordAutoRun("api-version-seed");
    const response = await app!.inject({
      method: "POST",
      url: "/api/runs",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        log: { ...log, engineVersion: "0.0.0" },
        score: scoreRun(run).score,
      },
    });

    expect(response.statusCode).toBe(422);
    expect((response.json() as { error: string }).error).toContain("version mismatch");
  });

  it("rejects an invalid run log", async () => {
    const token = await session("api-tester");
    const response = await app!.inject({
      method: "POST",
      url: "/api/runs",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        log: {
          version: 1,
          seed: "invalid-api-run",
          engineVersion: ENGINE_VERSION,
          actions: [
            { type: "enter" },
            { type: "mulligan" },
            { type: "mulligan" },
            { type: "mulligan" },
          ],
        },
        score: 1,
      },
    });

    expect(response.statusCode).toBe(422);
  });
});

describe("GET /api/leaderboard", () => {
  it("returns submitted runs ordered by score", async () => {
    const response = await app!.inject({ method: "GET", url: "/api/leaderboard" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      entries: Array<{ rank: number; nickname: string; score: number }>;
    };
    expect(body.entries.length).toBeGreaterThan(0);
    expect(body.entries.some((entry) => entry.nickname === "api-tester")).toBe(true);
    expect(body.entries[0]?.rank).toBe(1);
  });
});
