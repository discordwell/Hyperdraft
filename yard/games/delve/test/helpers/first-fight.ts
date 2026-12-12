// A run's first fight, on the pack as the run plays it (A1, the unit run): the run opens on the first morning's choice
// (content `firstChoice` at start, LN122) and then travels its map, whose first row is the act's cold open alone, so it
// goes straight into that fight.

import type { Game, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, step } from "../../../../packages/core/src/index.ts";

/** The run past its first choice with no card taken: the state its first fight opens on. */
export function intoFirstFight(game: Game, s: GameState): GameState {
  let state = s;
  if (state.screen.screen === "reward" && state.screen.opening === true) {
    const skip = legalAction(game, state, "skipCard");
    if (skip === null) throw new Error("the first choice cannot be left");
    const r = step(game, state, skip.action);
    if (!r.ok) throw new Error(`the first choice was not left: ${r.rejected.reason}`);
    state = r.state;
  }
  if (state.screen.screen !== "encounter") throw new Error(`the run did not go into its first fight (${state.screen.screen})`);
  return state;
}
