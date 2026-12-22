// What an action would do, before it is done (rules 12, "What the screen must show"): a card let go, an Act, an ink, a
// source, END TURN with its orders. The engine's own `step` runs it on a copy whose hidden parts are masked (the deck's
// order, a dark hunter's move), so a number shown is the number that happens, and never worked out twice.

import type { Action, Game, GameState } from "../../../../packages/core/src/index.ts";
import type { Ahead } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

/** Null where the action is not legal. For END TURN, `after` is the state as the hunt's turn has ended and before the next draw. */
export function ahead(game: Game, state: GameState, action: Action): Ahead<GameState> | null {
  return unbuilt("told", `ahead ${[game, state, action].length}`);
}
