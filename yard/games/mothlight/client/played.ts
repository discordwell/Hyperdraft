import type { GameState } from "../../../packages/core/src/index.ts";
import { gameForRun } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** The game as this run plays it, its tuning read in. */
export const played = (state: GameState) => gameForRun(game, state.run);
