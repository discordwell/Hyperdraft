// Drunk (rules 80-84, 143). Unit: drink, scry and pairs (U4).

import type { CardFace, EncSim } from "@yard/core";
import { notImplemented } from "@yard/core";

/** The Drunk a face adds when played: the sum of its top-level `drink` operations (lint: at most one). */
export function drinkOf(face: CardFace): number {
  return notImplemented("drinkOf");
}

/** Rule 81 (Hip Flask counted): drunk + what this play adds <= economy.drunkCap. */
export function canPlayDrink(es: EncSim, face: CardFace): boolean {
  return notImplemented("canPlayDrink");
}

/** Rule 13: Drunk drops by 1, never below 0. Emits `drunk`. */
export function drunkTurnStart(es: EncSim): void {
  notImplemented("drunkTurnStart");
}

/** Rule 84: max(0, drunk - threshold) once drunk >= 3, threshold economy.drunkFree or Iron Liver's drunkThreshold. */
export function spendPenalty(es: EncSim): number {
  return notImplemented("spendPenalty");
}

/** Adds Drunk, capped at economy.drunkCap (rule 143). Emits `drunk`. */
export function addDrunk(es: EncSim, n: number): void {
  notImplemented("addDrunk");
}
