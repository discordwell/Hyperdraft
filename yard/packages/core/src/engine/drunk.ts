// Drunk's two costs (rules 165-174), the owner's third design (BRIEF 5.3,
// 2026-12-04): "a percentage chance for any attack to miss and for symbols to
// be dead". Drunk is read as your turn starts, before it drops (rule 13), and
// each card of that turn's draw is rolled as it joins your hand: an Attack card
// for a miss, every card for dead symbols, each by its own keyed roll (rule
// 129). Nothing is rolled on the turn you drink, nor when a card is played, so
// a card shows its marks before you act (rule 170).
//
// The marks are on hand cards, which every play and spend reads, so they live
// in the engine beside Paired (pairs.ts), not in mechanics/drink. Unit: engine.

import type { CardUid } from "../ids.ts";
import type { CardFace, Tuning } from "../content.ts";
import { dealRule } from "../content.ts";
import type { Bps } from "../math.ts";
import type { EncSim } from "../rules.ts";
import type { EffectCtx, HandCard } from "../state.ts";
import { rngKeys } from "../rng-keys.ts";
import type { RngKey } from "../rng-keys.ts";
import { rollIndex } from "../rng.ts";
import { defOf, faceOf } from "./lookup.ts";
import { priceOf } from "./energy.ts";
import { hasStatic, staticsOf } from "./in-force.ts";
import { hasEnergyPool } from "../chassis.ts";
import { mechCostLess, mechCosts } from "../mechanic.ts";

/** 100% in basis points: a roll is an integer in [0, ALWAYS). */
const ALWAYS = 10000;

/** The two chances a Drunk gives (rule 165), in basis points. */
export type DrunkChances = { readonly miss: Bps; readonly dead: Bps };

/** Rule 165: the chances the Drunk read as a turn starts gives each card of that turn's draw; past the table, its last row. */
export function drunkChances(drunk: number, tuning: Tuning): DrunkChances {
  const at = (table: readonly Bps[]) => Math.min(ALWAYS, table[Math.max(0, Math.min(drunk, table.length - 1))] ?? 0);
  return { miss: at(tuning.missByDrunk), dead: at(tuning.deadByDrunk) };
}

/** Rule 165's "up to 2 nothing happens": the largest Drunk whose chances are both 0. */
export function drunkFree(tuning: Tuning): number {
  let free = 0;
  while (free < tuning.drunkCap) {
    const next = drunkChances(free + 1, tuning);
    if (next.miss > 0 || next.dead > 0) break;
    free += 1;
  }
  return free;
}

/**
 * A keyed roll against a chance (rule 129): true when the roll lands under it.
 * The same roll is compared with a larger chance at a larger Drunk, so more
 * Drunk only adds marks. A forced `index` (an example's stated roll) wins.
 */
function lands(es: EncSim, key: RngKey, chance: Bps): boolean {
  return chance > 0 && rollIndex(es.run, key, ALWAYS) < chance;
}

/**
 * Rules 166-168: the card at `place` (from 0) of this turn's rule 13 draw, as it
 * joins the hand: an Attack card is rolled for a miss, and every card for dead
 * symbols, each by its own roll. Junk is never rolled.
 */
export function rollMarks(es: EncSim, card: HandCard, place: number, chances: DrunkChances): void {
  const def = defOf(es.game, es.run, card.uid);
  if (def.type === "junk") return;
  const { key, turn } = es.enc;
  const face = faceOf(es.game, es.run, card.uid);
  // An Attack card whose blow lands on a later turn has nothing to miss with now, but where a miss hits the whole room it does then.
  const now = face !== null && (face.effect.length === 0 || face.effect.some((op) => op.op !== "delay"));
  const strikes = def.type === "attack" && face !== null && !face.keywords.includes("steady") && (now || (missSweeps(es) > 0 && missPaidExtra(es) === null));
  if (strikes && lands(es, rngKeys.miss(key, turn, place), chances.miss)) card.miss = true;
  if (lands(es, rngKeys.dead(key, turn, place), chances.dead)) card.dead = true;
}

/** Rule 171: once the turn has ended (after rule 21), the marks end, so a card kept in hand is clear next turn. */
export function endDrunkMarks(es: EncSim): void {
  for (const h of es.enc.piles.hand) {
    if (h.miss !== true && h.dead !== true) continue;
    delete h.miss;
    delete h.dead;
    es.log.emit({ e: "marked", card: h.uid, miss: false, dead: false });
  }
}

function inHand(es: EncSim, uid: CardUid): HandCard | undefined {
  for (const h of es.enc.piles.hand) if (h.uid === uid) return h;
  return undefined;
}

/** Rule 168: the card is in your hand with dead symbols this turn. */
export function symbolsDead(es: EncSim, uid: CardUid): boolean {
  return inHand(es, uid)?.dead === true;
}

/** Iron Liver (part 4 V34d): the extra energy an Attack card marked to miss costs, so that it hits; null without it. */
export function missPaidExtra(es: EncSim): number | null {
  const mods = staticsOf(es, "missPaid");
  return mods.length === 0 ? null : Math.min(...mods.map((m) => m.extraCost));
}

/** How often an attack of yours that misses hits every enemy instead (`drunkSweep`), the best in force; 0 where a miss is a miss. */
export function missSweeps(es: EncSim): 0 | 1 | 2 {
  return staticsOf(es, "drunkSweep").reduce<0 | 1 | 2>((most, m) => (m.times > most ? m.times : most), 0);
}

/** Rule 167: this play deals no damage at all. */
export const hitsNobody = (ctx: EffectCtx): boolean => ctx.misses === true && ctx.sweeps === undefined;

/** Rule 167: playing this hand card now misses: it is marked to miss and no relic pays for the hit. */
export function willMiss(es: EncSim, uid: CardUid): boolean {
  return inHand(es, uid)?.miss === true && missPaidExtra(es) === null;
}

/** Rule 15 with Iron Liver: the points this hand card costs now, less what a module takes off (`Mechanic.costLess`), never below 0, whatever a deal makes of a point. */
export function costPoints(es: EncSim, uid: CardUid, face: CardFace): number {
  const held = inHand(es, uid);
  // It came back from whoever held it (engine/taken.ts).
  if (held?.free === true) return 0;
  return Math.max(0, mechCosts(es, uid, face) - mechCostLess(es, uid, face)) + (held?.miss === true ? (missPaidExtra(es) ?? 0) : 0);
}

/** What playing this hand card takes from the player now (engine/energy.ts priceOf). */
export function playCost(es: EncSim, uid: CardUid, face: CardFace): number {
  // X4b: a game with no energy pool plays its cards free of energy (chassis.ts hasEnergyPool).
  return hasEnergyPool(es.game) ? priceOf(es.game, costPoints(es, uid, face)) : 0;
}

/** Rule 168 with Rosa's Tab (part 4 V34c): whether a card with dead symbols may be spent, as 1 wild. */
export function deadSpendable(es: EncSim): boolean {
  return hasStatic(es, "deadSpendWild");
}
