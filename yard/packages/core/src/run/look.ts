// A day off looked at before it is taken (the owner, 2026-12-06: "I should be able to back out if I want to check the
// study to see what I can upgrade before forcing a spend"). Unit: run layer (U5).

import type { Game } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { Observation } from "../observe.ts";
import { observe } from "../observe.ts";
import { step } from "../engine/step.ts";
import { cloneState } from "../engine/clone.ts";
import { createLog } from "../engine/log.ts";
import { boardAction } from "./days.ts";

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

/**
 * Rule 110 on a day no day off may be taken: what Study or the Fence would show if one could be, so Study's upgrades
 * and the Fence's next stock can be read before a day off is free (peek look, defect 11). Its legal actions are what
 * the place would allow, none of them legal today. The Fence shows the stock of the next visit, which is the stock a
 * visit shows while the act lasts (rule 129 rolls it by act and visit). A day with a case of its own (rule 107's boss, a
 * late case) is such a day too, and its case has begun by the time its morning is shown. Null on any other screen, or
 * when the day off can be taken today (lookOffDuty then).
 */
export function lookClosedOffDuty(game: Game, state: GameState, what: "study" | "fence"): Observation | null {
  const begun = state.screen.screen === "encounter";
  if (!begun && (state.screen.screen !== "board" || lookOffDuty(game, state, what) !== null)) return null;
  const copy = cloneState(state);
  if (begun) copy.screen = { screen: "board" };
  copy.run.offDutyLeft = Math.max(1, copy.run.offDutyLeft);
  boardAction({ game, state: copy, log: createLog(false) }, { t: "offDuty", what });
  return observe(game, copy);
}
