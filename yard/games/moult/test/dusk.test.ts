// What says "as your turn ends" happens once. The core had begun to fire it for every game, and Moult still fired its own,
// so Rivet It Shut and the Thickness Gauge paid twice (three people who played by hand, 2026-12-23).

import { expect, it } from "vitest";
import type { CaseId } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** The first turn against a foe that only winds up, wearing 30: `kind` done first if it is given, then the turn ended. */
function next(card: string, relics: readonly string[], kind?: string) {
  let state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card, upgraded: false })) } as never);
  for (const relic of relics) state.run.relics.push(relic as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  for (const t of kind === undefined ? ["endTurn"] : [kind, "endTurn"]) {
    if (state.screen.screen !== "encounter") throw new Error("no fight");
    state.screen.enc.player.block = 30;
    const went = step(game, state, legalActions(game, state).find((l) => l.action.t === t)!.action);
    if (!went.ok) throw new Error("not done");
    state = went.state;
  }
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc.player;
}

it("Rivet It Shut gives 1 Might for every 5 Shell worn, once", () => {
  expect(next("rivet", [], "play").statuses.grit).toBe(6);
});

it("the Thickness Gauge gives 1 energy for the next turn, once", () => {
  expect(next("cut", ["gauge"]).energy - next("cut", []).energy).toBe(1);
});
