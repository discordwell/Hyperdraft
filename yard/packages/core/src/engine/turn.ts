// The player's turn. Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 13, in order: Block removed; Bleeding; Drunk drops (rules.drink.turnStart);
 * energy set to economy.energy plus energyPerTurn statics; draw economy.draw
 * plus drawPerTurn statics (zones.drawCards); then turnStart triggers, relics in
 * the order got and then Habits in the order played. Resets `turnState`.
 */
export function startPlayerTurn(es: EncSim): void {
  notImplemented("startPlayerTurn");
}

/**
 * Rule 21, in order: the chosen spend (already legal) goes to
 * caseTrack.endTurnSpend, which does Hunch, placement and the Floor; then the
 * rest of the hand is discarded except Pocket cards (zones.discardHandAtEndOfTurn);
 * then the player's Exposed and Shaken drop by 1 (rule 76). Unless the
 * encounter ended, the enemy turn runs (enemy-turn.ts) and the next turn starts.
 */
export function endTurn(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  notImplemented("endTurn");
}

/** Every legal spend set for the current hand: subsets of spendable cards (not Junk) of size 0..spendLimit. */
export function spendSets(es: EncSim): CardUid[][] {
  return notImplemented("spendSets");
}
