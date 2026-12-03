// End-of-turn spending (rules 21-29, 7, 10, 84). Unit: case track (U3).

import type { CardSymbol, CardUid, EncSim } from "@yard/core";
import { notImplemented } from "@yard/core";

/** Rule 23: economy.spendLimit + turn and encounter deltas + spendLimitAlways statics - rules.drink.spendPenalty, never below 0. */
export function spendLimit(es: EncSim): number {
  return notImplemented("spendLimit");
}

/** Rule 26: wilds from a turn's spent symbols (Both cards included); wilds never count as a kind (rule 2). Eureka's hunchBonus adds to a Hunch that fires. */
export function hunchWilds(spent: readonly (readonly CardSymbol[])[], four: number, five: number, bonus: number): number {
  return notImplemented("hunchWilds");
}

/**
 * Rule 21 middle: collect the spent cards' and Both cards' effective symbols
 * (triggers.effectiveSymbols), emit `spent`, Hunch, place step by step
 * (planPlacement, re-planned after each on-fill effect since it may Rewrite or
 * summon), lost symbols, the Floor (2+ cards spent, Both included, and nothing
 * went onto any step this turn: economy.floor.wilds placed), spent cards to
 * the discard pile (rule 25). Stops the moment the encounter ends (rule 39).
 */
export function endTurnSpend(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  notImplemented("endTurnSpend");
}

/** Rule 38 (Fill N, Press Card, Deduce): N wilds placed now like spent symbols. */
export function fillWilds(es: EncSim, n: number): void {
  notImplemented("fillWilds");
}
