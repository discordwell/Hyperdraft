// The hard fights of the first act. The Slater lay there Cracked 2 each time it cast its back half, as a beast on its back
// does: the two moves have one name (2026-12-23). And the Ant-lion's jaws come on the third turn, whether she climbs out on the
// first or not: strong players had it dead on the fourth, and had never seen them.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

function facing(caseId: string): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as never, soured: false, street: null });
  return state;
}
const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const foe = (state: GameState) => enc(state).enemies[0]!;
const act = (state: GameState, t: "mech" | "endTurn"): GameState => {
  const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === t)!.action);
  if (!done.ok) throw new Error(`refused: ${t}`);
  return done.state;
};

it("the Slater is not Cracked for casting its back half", () => {
  const state = facing("a1_slater");
  expect(foe(state)).toMatchObject({ intent: { action: "back" }, statuses: { exposed: 0 } });
});
// By hand, 2026-12-24: at the third moult of a fight the third man went up, and the one behind him, last now, went up as well.
it("the Queue: a moult moves one man up a suit, whoever stands behind him", () => {
  let state = facing("a2_queue");
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  const suits = (): string[] => enc(state).enemies.map((e) => (e.enemy as string).slice(-1)), seen = [suits().join("")];
  for (let i = 0; i < 4; i++) { enc(state).player.block = 10; state = act(state, "mech"); seen.push(suits().join("")); state = act(state, "endTurn"); }
  expect(seen).toEqual(["1234", "1233", "1232", "1222", "1221"]);
});
