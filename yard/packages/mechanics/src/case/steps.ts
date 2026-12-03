// Steps filling, on-fill effects and victory (rules 35-40, 43, 53, 138, 140).
// Unit: case track (U3).

import type { EncSim, StepKey } from "@yard/core";
import { notImplemented } from "@yard/core";

/**
 * Marks a step filled and emits `stepFilled`; then rule 138 its on-fill effect
 * (source: step), then rule 140 `anyStepFilled` triggers, then pattern swaps
 * keyed to this step take effect (intents.refreshSwappedIntents), then the
 * victory check. For the optional step, rule 43's reward instead.
 */
export function fillStep(es: EncSim, key: StepKey, optional: boolean): void {
  notImplemented("fillStep");
}

/** Rules 35, 37, 40: fill the current step while it is a Defeat (or two-way) step that is already true, then check victory. */
export function settle(es: EncSim): void {
  notImplemented("settle");
}

/** Rule 39: every step filled sets enc.outcome to "victory" (unless the player already lost, rule 69). */
export function checkVictory(es: EncSim): void {
  notImplemented("checkVictory");
}

/** Rules 36, 53: the current Survive step gains 1, and fills when it reaches its turns. */
export function afterEnemyTurn(es: EncSim): void {
  notImplemented("afterEnemyTurn");
}
