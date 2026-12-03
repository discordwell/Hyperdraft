// Closing a case and its rewards (rules 96, 100-102, 123-125). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { CaseTier } from "../content.ts";
import type { EncSim, Game, Sim } from "../rules.ts";
import type { CardOffer, GameState, RunState } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 96, called by encounter.finishEncounter on victory, while the encounter
 * is still on screen: the case's onClose effect; heal; gold; an elite's relic;
 * bonus grants from `reward` operations; run.closed; then the reward screen
 * with the card choice (and, after an Act 1 or 2 boss, rule 101's heal, boss
 * relic choice and rare card choice). The last act's boss wins the run (102).
 */
export function closeCase(es: EncSim): void {
  notImplemented("closeCase");
}

/** Rules 123-125: 3 different cards by rarity odds with rare pity, maybe upgraded by act. Updates run.rarePity. */
export function rollCardOffer(game: Game, run: RunState, key: RngKey, tier: CaseTier | "rare"): CardOffer[] {
  return notImplemented("rollCardOffer");
}

/** takeCard per option and skipCard, or takeRelic per boss relic, for the head of the queue. */
export function rewardActions(game: Game, state: GameState): Action[] {
  return notImplemented("rewardActions");
}

/** Answers the head of the queue; when the queue empties, follow-ups join (leads.addFollowUps) and the day ends, the act moves on, or the run is won. */
export function rewardAction(sim: Sim, action: Action): void {
  notImplemented("rewardAction");
}
