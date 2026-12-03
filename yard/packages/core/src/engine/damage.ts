// The one damage function (rules 64-67, 72). Statuses change numbers at named
// points here and nowhere else. Unit: engine (U1).

import type { EncSim } from "../rules.ts";
import type { EffectSource, RunState } from "../state.ts";
import type { Statuses } from "../statuses.ts";
import type { UnitRef } from "../events.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 65 (attacks) / 66 (anything else), before Block: base, plus the
 * attacker's Grit, times 3/2 if the target is Exposed, times 3/4 if the
 * attacker is Shaken, rounded down ONCE at the end (math.ts mulBps on the
 * product of both factors, not twice). Not an attack: base unchanged.
 * Never below 0. Pure, so intents (rule 47) and text use it too.
 */
export function computeHit(base: number, attacker: Statuses | null, target: Statuses, attack: boolean): number {
  return notImplemented("computeHit");
}

/** Whether damage from this source with this operation kind is an attack (rule 64). */
export function isAttack(source: EffectSource, op: "damage" | "attack"): boolean {
  return notImplemented("isAttack");
}

/**
 * One hit: computeHit, Block absorbs (rule 72), HP lost, events `hit`/`block`/`hp`,
 * then encounter.settle (rule 69). Returns the HP lost.
 */
export function dealHit(es: EncSim, source: EffectSource, attacker: UnitRef | null, target: UnitRef, base: number, attack: boolean): number {
  return notImplemented("dealHit");
}

/** HP loss that Block does not stop (rule 77's Bleeding). Settles afterwards. */
export function loseHp(es: EncSim, unit: UnitRef, n: number): void {
  notImplemented("loseHp");
}

export function addBlock(es: EncSim, unit: UnitRef, n: number): void {
  notImplemented("addBlock");
}

/** Heals the player up to max HP (rule 98). Usable in and out of encounters. */
export function healPlayer(run: RunState, n: number): number {
  return notImplemented("healPlayer");
}
