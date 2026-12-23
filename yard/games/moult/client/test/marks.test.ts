// Rather the Arm, one better, stood under her health as a mark with 999 on it (a player, 2026-12-23): what has no end is no
// number she can count on.

import { expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { viewOf } from "../../mechanics/moult.ts";
import { waitingOn } from "../stage/waits.ts";

/** Her marks once she has played the card. */
function marks(upgraded: boolean) {
  const state: GameState = newRun(game, { seed: seed(4), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card: "better", upgraded })) } as never);
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_slater" as never, soured: false, street: null });
  const went = step(game, state, legalActions(game, state).find(({ action }) => action.t === "play")!.action);
  if (!went.ok) throw new Error("not to be played");
  const { screen } = observe(game, went.state);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return waitingOn(viewOf(screen)!, screen).filter((m) => m.glyph === "wBetter");
}

it("every hit of the turn is said in words, and the next one as a number", () => {
  expect(marks(true)).toEqual([expect.objectContaining({ shown: "none", tip: expect.stringContaining("Every hit") as string })]);
  expect(marks(false)).toEqual([expect.objectContaining({ n: 1 })]);
});
