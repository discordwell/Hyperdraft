// The three public functions of bible part 3 section 2, minus observe
// (observe.ts). Unit: engine (U1).
//
// step: reject unless actionKey(action) is a legal key; clone once; route by
// screen and action type; if the encounter's outcome got set, finishEncounter;
// return the new state and the event blocks.
//   encounter: play -> playCard, endTurn -> endTurn, scryPlace -> placeScried
//   board / reward / fence / study -> run layer (run/days.ts dayAction, run/rewards.ts rewardAction,
//   run/fence.ts fenceAction, run/study.ts studyAction)

import type { Action, ActionKey, LegalAction, RejectReason } from "../actions.ts";
import type { EventBlock } from "../events.ts";
import type { Game } from "../rules.ts";
import type { GameState } from "../state.ts";
import { notImplemented } from "../todo.ts";

export type StepOptions = {
  /** Build the event log (default true). The simulator turns it off; the state must be identical either way. */
  readonly events: boolean;
};

export type StepResult =
  | { readonly ok: true; readonly state: GameState; readonly events: readonly EventBlock[] }
  | { readonly ok: false; readonly rejected: RejectReason; readonly legal: readonly LegalAction[] };

/** Applies one action. Never mutates `state`. Throws only on a bug, never on an illegal action. */
export function step(game: Game, state: GameState, action: Action, opts?: StepOptions): StepResult {
  return notImplemented("step");
}

/**
 * Every legal action, in a deterministic order: plays (hand order, then target
 * order), then endTurn spends (by size, then ascending uids; optionalFirst
 * false before true), or the scry placements, or the screen's actions.
 * Empty only on the `over` screen.
 */
export function legalActions(game: Game, state: GameState): LegalAction[] {
  return notImplemented("legalActions");
}

/** The canonical key of an action (actions.ts ActionKey). Spend sets are sorted. */
export function actionKey(action: Action): ActionKey {
  return notImplemented("actionKey");
}
