// Drunk (rules 80-84, 143). Unit: drink, scry and pairs (U4).
// Rule 83 (Drunk resets when an encounter ends) is the engine's finishEncounter.

import type { CardFace, EncSim } from "@yard/core";
import { hasStatic, staticsOf } from "@yard/core";

/** The Drunk a face adds when played: the sum of its top-level `drink` operations (lint: at most one). */
export function drinkOf(face: CardFace): number {
  let n = 0;
  for (const op of face.effect) if (op.op === "drink") n += op.n;
  return n;
}

/** Hip Flask: whether the next Drink card played adds no Drunk. */
export function nextDrinkFree(es: EncSim): boolean {
  return !es.enc.player.firstDrinkUsed && staticsOf(es, "firstDrinkFree").length > 0;
}

/** Rule 81 (Hip Flask counted): drunk + what this play adds <= economy.drunkCap. */
export function canPlayDrink(es: EncSim, face: CardFace): boolean {
  const n = drinkOf(face);
  if (n === 0) return true;
  const adds = nextDrinkFree(es) ? 0 : n;
  return es.enc.player.drunk + adds <= es.game.content.economy.drunkCap;
}

/** Rule 13: Drunk drops by 1, never below 0, unless drunkStays (V34d). Emits `drunk`. */
export function drunkTurnStart(es: EncSim): void {
  if (hasStatic(es, "drunkStays")) return;
  setDrunkTo(es, es.enc.player.drunk - 1);
}

/**
 * Rule 84: max(0, drunk - threshold) once Drunk is past tuning.drunkFree, the
 * threshold being drunkFree or Iron Liver's drunkThreshold, the largest
 * counting. Under drunkBoost (V34c), past the free level it is -1: no
 * penalty, and the spend limit 1 higher, whatever drunkThreshold says. Fork
 * 3's other penalties (tuning.drunkPenalty, core's engine/forks.ts) cost no
 * spends.
 */
export function spendPenalty(es: EncSim): number {
  const free = es.game.content.tuning.drunkFree;
  const drunk = es.enc.player.drunk;
  // "While your Drunk is 3 or more": 3 is the first point above the free 2.
  if (drunk <= free) return 0;
  if (hasStatic(es, "drunkBoost")) return -1;
  if ((es.game.content.tuning.drunkPenalty ?? "spends") !== "spends") return 0;
  let threshold = free;
  for (const mod of staticsOf(es, "drunkThreshold")) threshold = Math.max(threshold, mod.threshold);
  return Math.max(0, drunk - threshold);
}

/** Adds Drunk, capped at economy.drunkCap (rule 143). Emits `drunk`. */
export function addDrunk(es: EncSim, n: number): void {
  setDrunkTo(es, es.enc.player.drunk + n);
}

/** Sets Drunk to `n`, kept within 0 and the cap (rules 81, 143); emits `drunk` when it changes. */
export function setDrunkTo(es: EncSim, n: number): void {
  const player = es.enc.player;
  const after = Math.min(es.game.content.economy.drunkCap, Math.max(0, n));
  const delta = after - player.drunk;
  if (delta === 0) return;
  player.drunk = after;
  es.log.emit({ e: "drunk", delta, after });
}
