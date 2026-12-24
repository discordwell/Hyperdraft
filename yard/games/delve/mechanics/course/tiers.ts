// The ladder (2.7): a card's numbers from its tier. Owned by the T4 unit "work"; the architect wrote the signatures.

import type { CourseOp, CourseTuning, Size, Steps, Tier, Whole } from "../types.ts";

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

/**
 * The tier a thing that stands works at between its fires (Ring Wall's mend, Prospector's Lamp's dig, Bounce Back's hit
 * back, Shale Wall's Cracks): the one it last fired at. Regression (2026-12-22, played on Hard): each read its metal
 * alone, so a Fold lifted by a Cairn said 24, 72 and 144, and gave 12 and 36.
 */
export const standingTier = (b: { readonly tier: Tier; readonly lift?: number }): Tier => b.tier + (b.lift ?? 0);

/**
 * The ops that add to every dig while their thing stands: their numbers go by the tier it stands at, tables too, and it
 * keeps the highest it has fired at (`liftAfter`). Regression (2026-12-22, a fresh player): Step Up before Mother Lode
 * showed it fire at roots-metal, and it counted by its own metal, so the Step Up was thrown away.
 */
const RIDES_DIGS: ReadonlySet<CourseOp["op"]> = new Set<CourseOp["op"]>(["oreAgain", "oreExtra", "digMore"]);
export const ridesDigs = (d: { readonly ops: readonly CourseOp[] }): boolean => d.ops.some((op) => RIDES_DIGS.has(op.op));

/** The tiers above its metal a thing stands at once it has fired at `tier`: that fire's, or the highest yet for one that adds to every dig. */
export const liftAfter = (d: { readonly ops: readonly CourseOp[] }, b: { readonly tier: Tier; readonly lift?: number }, tier: Tier): number =>
  Math.max(tier - b.tier, ridesDigs(d) ? (b.lift ?? 0) : -Infinity);

/** Whether a card at `tier` digs a seam of `metal` (2.9): its tier is no more than `digReach` below the metal. */
export function reachesSeam(t: CourseTuning, tier: Tier, metal: Tier): boolean {
  return tier >= metal - t.digReach;
}

/**
 * A whole number at the card's own metal, `own` (types.ts `Steps`), whatever the row lifted the card to: the same at every
 * metal, or its table for wood to roots-metal, then its last step more a tier, at least 1. A table that ends lower than it
 * starts (Long Shift's noise) stays at its last, since a raise never takes away what the one before it gave.
 */
export function stepsAt(n: Whole, own: Tier): number {
  if (typeof n === "number") return n;
  return onLadder(n, n[4] < n[0] ? 0 : Math.max(1, n[4] - n[3]), own);
}

/** An op with each of its steps as the one number the card gives at its own metal. */
export type Settled<Op> = { readonly [K in keyof Op]: Steps extends Op[K] ? Exclude<Op[K], Steps> | number : Op[K] };

export const isTable = (v: unknown): v is Steps => Array.isArray(v) && v.length === 5 && v.every((n) => typeof n === "number");

/** `op` as a card of the metal `own` does it, fired at `tier`: its steps read (the page's lines, client/ops/). */
export const settled = <Op extends CourseOp>(op: Op, own: Tier, tier: Tier = own): Settled<Op> => {
  const by = RIDES_DIGS.has(op.op) ? tier : own;
  return Object.fromEntries(Object.entries(op).map(([k, v]) => [k, isTable(v) ? stepsAt(v, by) : v])) as unknown as Settled<Op>;
};

/**
 * Whether an op does nothing at the card's own metal: the count it gives is a step of 0. The Work passes it over, the
 * card's words and its face leave it out, and nothing says it did nothing. So an op reads its steps and never asks.
 */
export function idleAt(op: CourseOp, own: Tier): boolean {
  const { n, stacks, per } = op as { readonly n?: unknown; readonly stacks?: unknown; readonly per?: unknown };
  return [n, stacks, per].some((v) => isTable(v) && stepsAt(v, own) === 0);
}

/**
 * The tiers more a raise gives the next card (2026-12-22, the rule for the forge): every card that changes the cards after
 * it holds `LIFT_NEXT` beside what it does. As every `Steps` it goes by the lifter's own metal, so a lifter does not hand on
 * what it was given: read at the tier the row lifted it to, Double Shift, Step Up, Step Up, Hail of Stones hit every foe for 1056
 * in Act 2, and 288 so (the critic, 2026-12-22). This table is the one place the rule is tuned.
 */
export const LIFT: Steps = [0, 0, 1, 2, 3];
export const LIFT_NEXT = { op: "tier", at: "next", n: LIFT } as const;
/** A level for the next card at stone already, and what a raise gives it on top of that. */
export const NEXT_LEVEL = { op: "tier", at: "next", n: [1, 1, 2, 3, 4] } as const satisfies { readonly op: "tier"; readonly at: "next"; readonly n: Steps };

/** A Size at the tier the card fires at: `m` times M, to the nearest whole, and `d` times D, plus `plus` (Mattock 2M+2; Burst the Vein 2 at stone; Drill the Line; Hunker Down). */
export function sizeAt(t: CourseTuning, size: Size, tier: Tier): number {
  return Math.round(size.m * magnitudeAt(t, tier)) + size.plus + (size.d === undefined ? 0 : size.d * digAt(t, tier));
}

/** Either kind of number on a card whose own metal is `own`, firing at `tier`: a Size grows with the row's lift, a count does not. */
export function amountAt(t: CourseTuning, n: Size | Whole, tier: Tier, own: Tier): number {
  return typeof n === "object" && "m" in n ? sizeAt(t, n, tier) : stepsAt(n, own);
}
