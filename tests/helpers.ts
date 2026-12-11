import {
  advanceRoom,
  chooseEventOption,
  chooseRoom,
  createRun,
  ENGINE_VERSION,
  getEvent,
  getNextRooms,
  handValue,
  hitRun,
  nextRoundRun,
  retreatRun,
  startRoom,
  standRun,
  buyShopItem,
  claimReward,
  useRest,
  type RunAction,
  type RunLog,
  type RunState,
} from "@hearty22/deckbound-engine";

export function recordAutoRun(seed: string, maxSteps = 300): { log: RunLog; run: RunState } {
  let run = createRun({ seed });
  const actions: RunAction[] = [];

  for (let step = 0; step < maxSteps && run.status === "active"; step += 1) {
    if (run.pendingChoice) {
      const nextRoom = getNextRooms(run)[0]!;
      actions.push({ type: "choose", roomId: nextRoom.id });
      run = chooseRoom(run, nextRoom.id);
      continue;
    }

    if (run.currentEvent) {
      if (!run.currentEvent.resolved) {
        const event = getEvent(run.currentEvent.eventId);
        const option =
          event.options.find(
            (candidate) =>
              candidate.requiresChips === undefined || run.chips >= candidate.requiresChips,
          ) ?? event.options[0]!;
        actions.push({ type: "event", optionId: option.id });
        run = chooseEventOption(run, option.id);
      } else {
        actions.push({ type: "advance" });
        run = advanceRoom(run);
      }
      continue;
    }

    if (run.pendingReward) {
      const rewardId = run.pendingReward[0]!.id;
      actions.push({ type: "claim", rewardId });
      run = claimReward(run, rewardId);
      continue;
    }

    if (run.shop) {
      const affordable = run.shop.find((item) => !item.sold && item.price <= run.chips);
      if (affordable) {
        actions.push({ type: "buy", itemId: affordable.id });
        run = buyShopItem(run, affordable.id);
      } else {
        actions.push({ type: "advance" });
        run = advanceRoom(run);
      }
      continue;
    }

    if (!run.roomEntered) {
      actions.push({ type: "enter" });
      run = startRoom(run);
      continue;
    }

    if (run.currentCombat) {
      if (run.rooms[run.roomIndex]?.type === "boss") {
        actions.push({ type: "retreat" });
        run = retreatRun(run);
        continue;
      }
      const combat = run.currentCombat;
      if (combat.roundPhase === "resolved") {
        actions.push({ type: "deal" });
        run = nextRoundRun(run);
        continue;
      }
      const total = handValue(combat.hand).total;
      const canHit = combat.drawPile.length + combat.discardPile.length > 0;
      if (total < 17 && canHit) {
        actions.push({ type: "hit" });
        run = hitRun(run);
      } else {
        actions.push({ type: "stand" });
        run = standRun(run);
      }
      continue;
    }

    if (run.rooms[run.roomIndex]?.type === "rest") {
      if (!run.restUsed) {
        actions.push({ type: "rest" });
        run = useRest(run);
      } else {
        actions.push({ type: "advance" });
        run = advanceRoom(run);
      }
      continue;
    }

    actions.push({ type: "advance" });
    run = advanceRoom(run);
  }

  return {
    log: {
      version: 1,
      seed,
      engineVersion: ENGINE_VERSION,
      actions,
    },
    run,
  };
}
