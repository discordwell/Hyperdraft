// The sign on a foe she holds by the leg says what the hold takes from it. It left her Might out, so it said 6 where 14
// came (a player, 2026-12-23).

import { expect, it } from "vitest";
import type { CaseId } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { viewOf } from "../mechanics/moult.ts";

it.each([0, 1])("while the foe is Cracked %i", (cracked) => {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card: "grip", upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  if (state.screen.screen !== "encounter") throw new Error("no fight");
  state.screen.enc.player.statuses.grit = 5;
  state.screen.enc.enemies[0]!.statuses.exposed = 3 * cracked;
  const act = (from: typeof state, kind: string) => {
    const went = step(game, from, legalActions(game, from).find((l) => l.action.t === kind)!.action);
    if (!went.ok || went.state.screen.screen !== "encounter") throw new Error("not done");
    return went.state;
  };
  const held = act(state, "play"), shown = observe(game, held).screen;
  const says = shown.view === "encounter" ? viewOf(shown)!.held[0]!.n : 0, hp = held.screen.screen === "encounter" ? held.screen.enc.enemies[0]!.hp : 0;
  const after = act(held, "endTurn").screen;
  expect(says).toBeGreaterThan(6);
  expect(hp - (after.screen === "encounter" ? after.enc.enemies[0]!.hp : 0)).toBe(says);
});
