import type { FastifyInstance } from "fastify";
import { afterEach, describe, expect, it } from "vitest";

import { buildServer } from "../src/server.js";

let app: FastifyInstance | undefined;

afterEach(async () => {
  await app?.close();
  app = undefined;
});

describe("GET /api/health", () => {
  it("returns the service status", async () => {
    app = buildServer();
    const response = await app.inject({ method: "GET", url: "/api/health" });

    expect(response.statusCode).toBe(200);
    expect(response.json()).toEqual({ status: "ok", service: "deckbound-api" });
  });
});

describe("GET /api/engine", () => {
  it("evaluates a deterministic hand with the shared engine", async () => {
    app = buildServer();
    const response = await app.inject({ method: "GET", url: "/api/engine" });

    expect(response.statusCode).toBe(200);
    const body = response.json() as {
      version: string;
      hand: unknown[];
      rank: string;
      damage: number;
    };
    expect(body.version).toBe("0.1.0");
    expect(body.hand).toHaveLength(5);
    expect(typeof body.rank).toBe("string");
    expect(body.damage).toBeGreaterThan(0);
  });
});
