import {
  createRng,
  createStarterDeck,
  ENGINE_VERSION,
  evaluateHand,
  scoreHand,
} from "@hearty22/deckbound-engine";
import type { FastifyPluginAsync } from "fastify";

export const engineRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/engine", async () => {
    const hand = createRng("api-demo").shuffle(createStarterDeck()).slice(0, 5);
    const result = evaluateHand(hand);
    const score = scoreHand(result, { weakSuit: "spades" });

    return {
      version: ENGINE_VERSION,
      hand: hand.map((card) => ({
        id: card.id,
        rank: card.rank,
        suit: card.suit,
      })),
      rank: result.rank,
      damage: score.damage,
    };
  });
};
