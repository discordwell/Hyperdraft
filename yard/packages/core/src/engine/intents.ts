// Patterns and intents (rules 46-48, 53, 56-57, 139). Unit: engine (U1).

import type { ActionId, EnemyUid } from "../ids.ts";
import { actionId } from "../ids.ts";
import type { ActionDef, PatternDef } from "../content.ts";
import type { EncSim, Game } from "../rules.ts";
import type { IntentActor } from "../rng-keys.ts";
import type { PatternCursor } from "../state.ts";
import { notImplemented } from "../todo.ts";

/** The built-in Hesitate action (rule 57): does nothing. */
export const HESITATE: ActionDef = { id: actionId("hesitate"), name: "Hesitate", effect: [] };

/**
 * The pattern's next action for `turn`, advancing the cursor: the opener in
 * order, then the cycle, or a weighted pick rolled now (rule 48) with key
 * rngKeys.intent(enc, actor, turn) and "never twice in a row" honoured.
 */
export function nextAction(es: EncSim, actor: IntentActor, pattern: PatternDef, cursor: PatternCursor, turn: number): ActionId {
  return notImplemented("nextAction");
}

/** Rule 139: the action after pattern swaps (by filled step or set flag) and `enc.swaps`. */
export function effectiveAction(es: EncSim, actor: IntentActor, picked: ActionId): ActionId {
  return notImplemented("effectiveAction");
}

/** Rule 53 (and rule 95's first intents): every enemy and the Scene show their intents for `turn`. */
export function showIntents(es: EncSim, turn: number): void {
  notImplemented("showIntents");
}

/** Shows one enemy's intent for `turn` (an arrival during the player's turn). */
export function showEnemyIntent(es: EncSim, uid: EnemyUid, turn: number): void {
  notImplemented("showEnemyIntent");
}

/** Rule 139 "at once": re-derive shown intents after a swap became active. */
export function refreshSwappedIntents(es: EncSim): void {
  notImplemented("refreshSwappedIntents");
}

/** The ActionDef for an id in a pattern, or HESITATE. */
export function actionDef(pattern: PatternDef | null, id: ActionId): ActionDef {
  return notImplemented("actionDef");
}

/** The pattern of an enemy or the Scene. */
export function patternOf(game: Game, es: EncSim, actor: IntentActor): PatternDef | null {
  return notImplemented("patternOf");
}
