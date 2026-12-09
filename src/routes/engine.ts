import {
  createStarterDeck,
  ENEMIES,
  ENGINE_VERSION,
  handValue,
  scoreBlackjackHand,
  startCombat,
} from "@hearty22/deckbound-engine";
import type { FastifyPluginAsync } from "fastify";

export const engineRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/engine", async () => {
    const combat = startCombat({
      deck: createStarterDeck(),
      enemy: ENEMIES.intern!,
      seed: "api-demo",
      stake: 5,
    });
    const hand = handValue(combat.hand);
    const score = scoreBlackjackHand(combat.hand, {
      weakSuit: combat.enemy.weakSuit,
      stake: combat.stake,
    });

    return {
      version: ENGINE_VERSION,
      hand: combat.hand.map((card) => ({
        id: card.id,
        rank: card.rank,
        suit: card.suit,
      })),
      dealerUpcard: combat.dealerHand[0]
        ? {
            id: combat.dealerHand[0].id,
            rank: combat.dealerHand[0].rank,
            suit: combat.dealerHand[0].suit,
          }
        : null,
      total: hand.total,
      soft: hand.soft,
      damage: score.damage,
    };
  });
};
