import type { FastifyPluginAsync } from "fastify";
import { eq } from "drizzle-orm";

import { getDb } from "../db/client.js";
import { players } from "../db/schema.js";
import { sessionSchema } from "../schemas.js";

export const sessionRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/session", async (request, reply) => {
    const { nickname } = sessionSchema.parse(request.body);
    const db = getDb();

    const inserted = await db
      .insert(players)
      .values({ nickname })
      .onConflictDoNothing()
      .returning();
    let player = inserted[0];

    if (!player) {
      const found = await db.select().from(players).where(eq(players.nickname, nickname)).limit(1);
      player = found[0];
    }

    if (!player) {
      return reply.status(500).send({ error: "Could not create player" });
    }

    const token = app.jwt.sign({ sub: player.id, nickname: player.nickname }, { expiresIn: "30d" });

    return {
      token,
      player: { id: player.id, nickname: player.nickname },
    };
  });
};
