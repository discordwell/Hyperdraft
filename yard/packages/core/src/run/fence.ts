// The Fence (rules 126-127). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { Game, Sim } from "../rules.ts";
import type { FenceStock, GameState, RunState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/** New stock, rolled with rngKeys.fence(act, visit): 6 different cards (one at half price), 3 relics, one removal. */
export function rollFenceStock(game: Game, run: RunState): FenceStock {
  return notImplemented("rollFenceStock");
}

/** Spends an off-duty action and shows the Fence. */
export function openFence(sim: Sim): void {
  notImplemented("openFence");
}

/** Affordable unsold items, removable cards (not `never` Junk) while the removal is unused, and leaveFence. */
export function fenceActions(game: Game, state: GameState): Action[] {
  return notImplemented("fenceActions");
}

/** Buys, removes (rule 127 price, run.removals + 1) or leaves (the day ends). */
export function fenceAction(sim: Sim, action: Action): void {
  notImplemented("fenceAction");
}
