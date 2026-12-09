import { createRun, getRunSummary, startRoom } from "@hearty22/deckbound-engine";
import type { FastifyPluginAsync } from "fastify";

export const runRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/run", async () => {
    const run = createRun({ seed: "api-demo" });
    const started = startRoom(run);
    const combat = started.currentCombat;

    return {
      summary: getRunSummary(started),
      enemy: combat?.enemy ?? null,
      hand:
        combat?.hand.map((card) => ({
          id: card.id,
          rank: card.rank,
          suit: card.suit,
        })) ?? [],
    };
  });
};
