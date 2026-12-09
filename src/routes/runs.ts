import { ENGINE_VERSION, replayRun, type RunLog } from "@hearty22/deckbound-engine";
import type { FastifyPluginAsync } from "fastify";

import type { SessionPayload } from "../auth.js";
import { getDb } from "../db/client.js";
import { runs } from "../db/schema.js";
import { submitRunSchema } from "../schemas.js";

export const submitRunRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/runs", async (request, reply) => {
    const payload = await request.jwtVerify<SessionPayload>();
    const { log, score } = submitRunSchema.parse(request.body);

    if (log.engineVersion !== ENGINE_VERSION) {
      return reply.status(422).send({
        error: `Engine version mismatch: expected ${ENGINE_VERSION}`,
      });
    }

    let result;
    try {
      result = replayRun(log as RunLog);
    } catch (cause) {
      return reply.status(422).send({
        error: cause instanceof Error ? cause.message : "Invalid run log",
      });
    }

    if (result.status === "active") {
      return reply.status(422).send({ error: "Run is not finished" });
    }
    if (result.score !== score) {
      return reply.status(422).send({ error: "Score mismatch", expected: result.score });
    }

    const db = getDb();
    const inserted = await db
      .insert(runs)
      .values({
        playerId: payload.sub,
        seed: log.seed,
        engineVersion: log.engineVersion,
        score: result.score,
        status: result.status,
        act: result.act,
        totalChipsEarned: result.totalChipsEarned,
        deckSize: result.deckSize,
        roomsCleared: result.roomsCleared,
        relics: result.relics,
        log: log as RunLog,
      })
      .onConflictDoNothing({ target: [runs.playerId, runs.seed] })
      .returning();

    if (!inserted[0]) {
      return reply.status(409).send({ error: "This run was already submitted" });
    }

    return reply.status(201).send({ run: inserted[0] });
  });
};
