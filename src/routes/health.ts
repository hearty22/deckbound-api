import { sql } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";

import { getDb } from "../db/client.js";

export const healthRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/health", async (request, reply) => {
    if (!process.env.DATABASE_URL) {
      return { status: "ok", service: "deckbound-api", db: "skipped" };
    }

    try {
      await getDb().execute(sql`select 1`);
      return { status: "ok", service: "deckbound-api", db: "ok" };
    } catch (cause) {
      request.log.error(cause);
      return reply.status(503).send({
        status: "error",
        service: "deckbound-api",
        db: "unavailable",
      });
    }
  });
};
