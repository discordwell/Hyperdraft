// The hard fights of the first act. The Slater lay there Cracked 2 each time it cast its back half, as a beast on its back
// does: the two moves have one name (2026-12-23).

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, newRun, seed, startEncounter } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

function facing(caseId: string): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return state;
}
const foe = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc.enemies[0]!;
};

it("the Slater is not Cracked for casting its back half", () => {
  const state = facing("a1_slater");
  expect(foe(state)).toMatchObject({ intent: { action: "back" }, statuses: { exposed: 0 } });
});
