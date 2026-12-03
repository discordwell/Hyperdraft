// The bill (rules 165-174), the owner's "play now, pay later" (2026-12-03):
// Drunk above the free line, read as your turn starts and before it drops,
// rolls Blur for each card of rule 13's draw and Reeling once. Which Attack
// cards a Reeling turn misses is Tuning.reelMisses (rule 170 as written by
// default: the first). Nothing is
// rolled on the turn you drink, and no Blur or Reeling when a card is played:
// they are rolled as the turn starts and shown before you act (rule 171).
//
// Blurred and Reeling are marks every play and spend reads, so they live in
// the engine beside Paired (pairs.ts), not in mechanics/drink. Unit: engine.

import type { CardUid } from "../ids.ts";
import type { CardFace, ReelMisses, Tuning } from "../content.ts";
import type { Bps } from "../math.ts";
import type { EncSim } from "../rules.ts";
import { rngKeys } from "../rng-keys.ts";
import type { RngKey } from "../rng-keys.ts";
import { rollIndex } from "../rng.ts";
import { hasStatic, staticsOf } from "./triggers.ts";

/** 100% in basis points: a roll is an integer in [0, ALWAYS). */
const ALWAYS = 10000;

/** Rule 165: your Drunk minus the free line, never below 0. */
export function billOf(drunk: number, tuning: Tuning): number {
  return Math.max(0, drunk - tuning.drunkFree);
}

/** Rules 166 and 169: a bill's chances, per drawn card and for Reeling, in basis points, never above 100%. */
export function billChances(bill: number, tuning: Tuning): { readonly blur: Bps; readonly reel: Bps } {
  return { blur: Math.min(ALWAYS, bill * tuning.blurPerPoint), reel: Math.min(ALWAYS, bill * tuning.reelPerPoint) };
}

/**
 * A keyed roll against a chance (rule 129): true when the roll lands under it.
 * The same roll is compared with a larger chance at a larger bill, so more
 * Drunk only adds marks. A forced `index` (an example's stated roll) wins.
 */
function lands(es: EncSim, key: RngKey, chance: Bps): boolean {
  return chance > 0 && rollIndex(es.run, key, ALWAYS) < chance;
}

/** Rule 166: whether the card at `place` (from 0) of this turn's rule 13 draw comes up Blurred. Junk is never rolled (the caller skips it). */
export function rollBlur(es: EncSim, place: number, chance: Bps): boolean {
  return lands(es, rngKeys.blur(es.enc.key, es.enc.turn, place), chance);
}

/** Rule 170's reading in force: Tuning.reelMisses, "first" (the rule as written) when the tuning leaves it out. */
export function reelMissesOf(tuning: Tuning): ReelMisses {
  return tuning.reelMisses ?? "first";
}

/** Rule 169: rolled once as the turn starts, after the draw. Under reelMisses "bill" a Reeling turn misses `bill` Attack cards (`bill` is never 0 then: no bill, no chance). */
export function rollReeling(es: EncSim, chance: Bps, bill: number): void {
  const ts = es.enc.turnState;
  ts.reeling = lands(es, rngKeys.reeling(es.enc.key, es.enc.turn), chance);
  if (ts.reeling && reelMissesOf(es.game.content.tuning) === "bill") ts.missesLeft = bill;
}

/**
 * Rule 170 after an Attack card has missed, as Tuning.reelMisses reads it:
 * "first" ends the Reeling; "bill" ends it once the bill's count has missed;
 * "all" leaves it until the turn ends or an effect ends it.
 */
export function afterMiss(es: EncSim): void {
  const ts = es.enc.turnState;
  switch (reelMissesOf(es.game.content.tuning)) {
    case "first":
      stopReeling(es);
      return;
    case "bill": {
      const left = (ts.missesLeft ?? 1) - 1;
      if (left > 0) ts.missesLeft = left;
      else stopReeling(es);
      return;
    }
    case "all":
      return;
  }
}

/** Rule 170: your Reeling ends (a miss under "first", an effect such as Hair of the Dog's, V36, or the end of your turn). */
export function stopReeling(es: EncSim): void {
  es.enc.turnState.reeling = false;
  delete es.enc.turnState.missesLeft;
}

/** What the screen says of Reeling (rules 170, 171): how many more Attack cards miss this turn, 0 when you are not Reeling, "all" when every one does. */
export function missesShown(es: EncSim): number | "all" {
  const ts = es.enc.turnState;
  if (!ts.reeling) return 0;
  const reading = reelMissesOf(es.game.content.tuning);
  return reading === "all" ? "all" : reading === "bill" ? (ts.missesLeft ?? 1) : 1;
}

/** Rules 167 and 170: once the turn has ended (after rule 21), Blur and Reeling end, so a card kept in hand is clear next turn. */
export function endBillMarks(es: EncSim): void {
  for (const h of es.enc.piles.hand) delete h.blurred;
  stopReeling(es);
}

export function isBlurred(es: EncSim, uid: CardUid): boolean {
  return es.enc.piles.hand.some((h) => h.uid === uid && h.blurred === true);
}

/** V34d (Iron Liver): the extra energy a Blurred card is played for, the smallest in force, or null when a Blurred card cannot be played (rule 167). */
export function blurPlayExtra(es: EncSim): number | null {
  const mods = staticsOf(es, "blurPlayable");
  return mods.length === 0 ? null : Math.min(...mods.map((m) => m.extraCost));
}

/** Rule 15 with V34d: the energy playing this hand card costs now. */
export function playCost(es: EncSim, uid: CardUid, face: CardFace): number {
  return face.cost + (isBlurred(es, uid) ? (blurPlayExtra(es) ?? 0) : 0);
}

/** Rule 167, with Fork 3's `blurSpendable` and V34c (Rosa's Tab): whether a Blurred card may be among the cards spent. */
export function blurredSpendable(es: EncSim): boolean {
  return es.game.content.tuning.blurSpendable || hasStatic(es, "blurredSpendWild");
}
