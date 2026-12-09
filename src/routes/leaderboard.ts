import { ENGINE_VERSION } from "@hearty22/deckbound-engine";
import { asc, desc, eq } from "drizzle-orm";
import type { FastifyPluginAsync } from "fastify";

import { getDb } from "../db/client.js";
import { players, runs } from "../db/schema.js";

export const leaderboardRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/leaderboard", async () => {
    const db = getDb();
    const rows = await db
      .select({
        id: runs.id,
        nickname: players.nickname,
        score: runs.score,
        status: runs.status,
        act: runs.act,
        roomsCleared: runs.roomsCleared,
        deckSize: runs.deckSize,
        relics: runs.relics,
        createdAt: runs.createdAt,
      })
      .from(runs)
      .innerJoin(players, eq(runs.playerId, players.id))
      .where(eq(runs.engineVersion, ENGINE_VERSION))
      .orderBy(desc(runs.act), desc(runs.score), asc(runs.createdAt))
      .limit(20);

    return {
      entries: rows.map((row, index) => ({ ...row, rank: index + 1 })),
    };
  });
};
