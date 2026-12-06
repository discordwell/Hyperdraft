// A day off looked at before it is taken (the owner, 2026-12-06: "I should be able to back out if I want to check the
// study to see what I can upgrade before forcing a spend"). Unit: run layer (U5).

import type { Game } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { Observation } from "../observe.ts";
import { observe } from "../observe.ts";
import { step } from "../engine/step.ts";

/**
 * Rule 110: what Study or the Fence shows on entering, without entering. It is the observation entering would give,
 * taken from a copy, so it shows nothing entering would not, and the run is untouched: the Fence's visit count stays,
 * so its stock (rule 129's roll by act and visit) is the same however often it is looked at. Null when that day off
 * cannot be taken now.
 */
export function lookOffDuty(game: Game, state: GameState, what: "study" | "fence"): Observation | null {
  const r = step(game, state, { t: "offDuty", what }, { events: false });
  return r.ok ? observe(game, r.state) : null;
}
