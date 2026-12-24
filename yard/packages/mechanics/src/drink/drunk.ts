// Drunk (rules 80-83, 143). Unit: drink, scry and pairs (U4).
// Rule 83 (Drunk resets when an encounter ends) is the engine's finishEncounter.
// Drunk's two costs (rules 165-174) are the engine's (core engine/drunk.ts):
// it reads Drunk as the turn starts, just before drunkTurnStart drops it.

import type { CardFace, EncSim } from "@yard/core";
import { dealRule, staticsOf } from "@yard/core";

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

/**
 * Rule 81: a Drink card cannot be played while your Drunk is at the cap, Hip Flask's free one included; below it,
 * any can, and what it adds past the cap is lost (setDrunkTo). 2026-12-04, the owner (BRIEF 5.3): "You refuse to
 * drink any more once you've hit ten."
 */
export function canPlayDrink(es: EncSim, face: CardFace): boolean {
  return drinkOf(face) === 0 || es.enc.player.drunk < es.game.content.tuning.drunkCap;
}

/**
 * Rules 13 and 82: Drunk drops by 1, never below 0, just after it has been
 * read (rule 165). Nothing stops the drop (2026-12-03: an old Hair of the Dog
 * did, and with Gin Mill it locked a case for good). Emits `drunk`.
 */
export function drunkTurnStart(es: EncSim): void {
  setDrunkTo(es, es.enc.player.drunk - 1);
}

/** Adds Drunk, or with a negative n drops it, kept within 0 and tuning.drunkCap (rule 143). Emits `drunk`. */
export function addDrunk(es: EncSim, n: number): void {
  setDrunkTo(es, es.enc.player.drunk + n);
}

/** Sets Drunk to `n`, kept within 0, or the least the run's deal lets it be, and the cap (rules 81, 143); emits `drunk` when it changes. */
export function setDrunkTo(es: EncSim, n: number): void {
  const player = es.enc.player;
  const after = Math.min(es.game.content.tuning.drunkCap, Math.max(dealRule(es.game, "drunkAtLeast") ?? 0, n));
  const delta = after - player.drunk;
  if (delta === 0) return;
  player.drunk = after;
  es.log.emit({ e: "drunk", delta, after });
}
