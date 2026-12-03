// The effect interpreter: runs operations one at a time (rule 68) from an
// explicit frame stack, so a paused effect is data (state.ts Pending).
// Unit: operations and text (U2).
//
// Loop: take the top frame; if it is finished, pop it (and if its `done` is
// set, call encounter.finishCardPlay); else run effect[next] through
// game.rules.ops[op.op].execute and advance `next`. Stop when the stack is
// empty, when `enc.pending` is set (scry; the remaining stack moves into it),
// or when `enc.outcome` is set (rule 39: nothing else happens).
//
// A multi-target operation must not run its targets in one call when a target
// can trigger something (rule 79: Con Artist hits between two statuses): the
// executor pushes one single-target frame per target, rightmost first.
// Rule 70: an operation aimed at an enemy that is gone does nothing to it.

import type { EnemyUid } from "../ids.ts";
import type { Amount, Condition, Effect, Sel } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import type { Choice, EffectCtx, Frame } from "../state.ts";
import type { UnitRef } from "../events.ts";
import { notImplemented } from "../todo.ts";

/** Pushes the effect and drives the stack until it is empty, paused or the encounter ended. */
export function runEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  notImplemented("runEffect");
}

/** Pushes a frame without driving (triggers push and let the running loop pick them up). */
export function pushEffect(es: EncSim, effect: Effect, ctx: EffectCtx, done: Frame["done"]): void {
  notImplemented("pushEffect");
}

/** Drives the stack (after a pending choice was answered and its stack restored). */
export function drive(es: EncSim): void {
  notImplemented("drive");
}

/** Moves the running stack into `enc.pending` with this choice. Called by the scry executor. */
export function pause(es: EncSim, choice: Choice): void {
  notImplemented("pause");
}

/** `base + per × count`, or the constant. Integer. */
export function evalAmount(es: EncSim, amount: Amount, ctx: EffectCtx): number {
  return notImplemented("evalAmount");
}

export function evalCondition(es: EncSim, cond: Condition, ctx: EffectCtx): boolean {
  return notImplemented("evalCondition");
}

/** The enemies a selector names now, left to right. Empty when the chosen enemy is gone (rule 70). */
export function selectEnemies(es: EncSim, sel: Sel, ctx: EffectCtx): EnemyUid[] {
  return notImplemented("selectEnemies");
}

/** The units a selector names now (the player included for `player` / `self` on player effects). */
export function selectUnits(es: EncSim, sel: Sel, ctx: EffectCtx): UnitRef[] {
  return notImplemented("selectUnits");
}

/** The acting unit of an effect source: the player for cards, relics, Habits and the case; the enemy for its intent; null for the Scene. */
export function actorOf(ctx: EffectCtx): UnitRef | null {
  return notImplemented("actorOf");
}
