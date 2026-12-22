// A step's events add up to its new state (core view.ts, tier 0): the screen keeps a view it folds each step's events
// into, so an act that changes the deck and says nothing leaves the screen on the old deck (ask T7-setting-events).

import type { Game, GameState, LegalAction } from "../../../../packages/core/src/index.ts";
import { foldEvents, legalAction, projectView, statusTableOf, step } from "../../../../packages/core/src/index.ts";

/** Takes the action by its key and returns the state after it; throws when it is refused or its events do not add up. */
export function takeAddingUp(game: Game, s: GameState, key: string): GameState {
  const l: LegalAction | null = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not taken here`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  const folded = JSON.stringify(foldEvents(projectView(s), r.events, statusTableOf(game)));
  if (folded !== JSON.stringify(projectView(r.state))) throw new Error(`${key}: the step's events do not add up to the new state`);
  return r.state;
}
