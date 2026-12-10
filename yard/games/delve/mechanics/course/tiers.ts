// The ladder (2.7): a card's numbers from its tier. Owned by the T4 unit "work"; the architect wrote the signatures.

import type { CourseTuning, Size, Tier } from "../types.ts";

/** A table's value at a tier: the table for wood to roots-metal, then `past` more for each tier above its top, with no top. */
function onLadder(table: readonly number[], past: number, tier: Tier): number {
  if (!Number.isInteger(tier) || tier < 0) throw new RangeError(`delve: tier ${tier} is not a tier (0 wood and up)`);
  const top = table.length - 1;
  return tier <= top ? table[tier]! : table[top]! + past * (tier - top);
}

/** M at a tier: the tuning's `magnitude` for wood to roots-metal, then `magnitudePast` more a tier past it, with no top. */
export function magnitudeAt(t: CourseTuning, tier: Tier): number {
  return onLadder(t.magnitude, t.magnitudePast, tier);
}

/** D at a tier: the tuning's `dig` for wood to roots-metal, then `digPast` more a tier past it. */
export function digAt(t: CourseTuning, tier: Tier): number {
  return onLadder(t.dig, t.digPast, tier);
}

/** Whether a card at `tier` digs a seam of `metal` (2.9): its tier is no more than `digReach` below the metal. */
export function reachesSeam(t: CourseTuning, tier: Tier, metal: Tier): boolean {
  return tier >= metal - t.digReach;
}

/** A card's number at a tier: `m` times M, plus `plus` (Mattock 2M+2). */
export function sizeAt(t: CourseTuning, size: Size, tier: Tier): number {
  return size.m * magnitudeAt(t, tier) + size.plus;
}
