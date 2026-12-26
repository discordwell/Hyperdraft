// The three roads' counts (docs/yard/delve/mechanic/synthesis.md 2.4, 6.1; T3 rounds 5 and 6, LN44, LN71, LN73;
// LN92 (2) and (4)), in one place: the Work fires them (work.ts), the leaf prices them (value.ts), and the words, the
// forecast and the client say them. Each count is a read of state the course already keeps, or of the row it is
// handed. The T4 architect wrote this file whole (round 4, 2026-12-10); a unit that needs it changed says so to the
// integrator and works to it as written. A3 r1's contract seat (2026-12-12) moved `rise`, `onCourse` and `fedCount` to
// ops/counts.ts, the one reader of every count.

import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning, Tier } from "../types.ts";
import { cairnStands, fedCount, rise } from "./ops/counts.ts";
import { stepsAt } from "./tiers.ts";

type DriveOp = Extract<CourseOp, { readonly op: "hitStanding" }>;
type FoldOp = Extract<CourseOp, { readonly op: "foldMend" }>;

/** Drive Home's hits in sizes as it fires (promise 25): `base + rise(count)`, 1, 2, 4, 7, 11 for 0 to 4 of its kind. */
export const driveHits = (op: DriveOp, count: number): number => op.base + rise(count);

/** Drive Home's hits by what stands of its kind, outside a Work. */
export function driveTimes(op: DriveOp, c: CourseState, data: (card: string) => CourseCardData): number {
  return driveHits(op, fedCount(c, data, op.count));
}

/** What a hit for a count deals, `per` its size: that much for each, or with `climbs` that much more for each than for the one before. */
export const perCount = (op: { readonly climbs?: true }, count: number, per: number): number => per * (op.climbs === true ? rise(count) : count);

/**
 * Topple's hits for the `walls` it throws, at its own metal: one a wall, each for the health of them all, and with a wall
 * thrown one more for each step of its raise. Where a deal has it throw one wall (`toppleWalls`), a raise adds none.
 */
export const toppleHits = (op: Extract<CourseOp, { readonly op: "topple" }>, t: CourseTuning, walls: number, own: Tier): number =>
  walls <= 0 ? 0 : walls + (t.toppleWalls === undefined ? stepsAt(op.again, own) : 0);

/**
 * What a card laid next to a wall mends it by, or has it hit for, while a Fold stands, in the Fold's own M (promise 28):
 * `rise` of one and its counted walls, the other walls standing from the `from`th on. With `from` 2 it gives 1, 1, 3, 6, 10
 * for 0 to 4 of them, and their squares, 1, 1, 4, 9, 16, under `foldShape` "square". `self`: the Fold as it stands, null
 * for one that does not yet.
 */
export const foldGives = (op: FoldOp, c: CourseState, data: (card: string) => CourseCardData, t: CourseTuning, self: Built | null): number => foldAt(op, foldCounted(op, c, data, self), t);

/** The same with so many walls counted. */
export function foldAt(op: FoldOp, walls: number, t: CourseTuning): number {
  const k = 1 + Math.max(0, walls - (op.from - 1));
  return t.foldShape === "square" ? k * k : rise(k);
}

/**
 * The walls the Fold `self` counts (its words: "other walls"): every wall standing on the course but itself. Another Fold
 * is one of them, a wall for every card (2026-12-26, BRIEF 5.180: it counted no Fold, and a player asked why it counted
 * too few).
 */
export function foldCounted(op: FoldOp, c: CourseState, data: (card: string) => CourseCardData, self: Built | null): number {
  return fedCount({ ...c, built: c.built.filter((b) => b !== self) }, data, op.count);
}

/** The Folds standing, by uid, one a Capstone sent beside the blocks too: each gives its own. */
export const foldsStanding = (c: CourseState, data: (card: string) => CourseCardData): readonly number[] =>
  c.built.filter((b) => cairnStands(b) && data(b.card).ops.some((o) => o.op === "foldMend")).map((b) => b.uid);

/**
 * Whether a laid card is an edge Temper counts (round 5; A4 r2, LN456): under `temperBar` "every" every edge; under
 * "raised" an edge whose metal is above the starter's (raised at the forge, or found raised), and under "place" one at
 * the place's own metal or better (`seamMetal`, the fight's seam). Its instance tier, the metal its card shows, not the
 * tier it fires at: a tier gained in the Work or kept for the fight changes nothing here.
 */
export function counted(card: { readonly kind: CourseCardData["kind"]; readonly tier: Tier }, t: CourseTuning, starterTier: Tier, seamMetal: Tier): boolean {
  if (card.kind !== "edge") return false;
  return t.temperBar === "every" ? true : t.temperBar === "place" ? card.tier >= seamMetal : card.tier > starterTier;
}

/**
 * Temper's step for k edges counted (promise 29), `own` its metal: `temperPer` at that metal times rise(k) (1, 3, 6 for 1 to 3 at
 * `temperPer` 1), times k under `temperShape` "flat" (A4 r2, LN456), or the same however many are there under "same" (2026-12-23).
 */
export const temperStep = (t: CourseTuning, k: number, own: Tier): number =>
  stepsAt(t.temperPer, own) * (t.temperShape === "same" ? Math.min(1, Math.max(0, k)) : t.temperShape === "flat" ? Math.max(0, k) : rise(k));

/** What Temper's lift gains with each Work it stands, k edges counted: `temperGrows` at its own metal, however many there are (2026-12-23). */
export const temperMore = (t: CourseTuning, k: number, own: Tier): number => (k > 0 ? stepsAt(t.temperGrows, own) : 0);

/**
 * The tiers Temper lifts an edge by with k edges counted: its step, and `temperMore` for each Work it has stood before this
 * one (`stood`). In the Work it is set (`set`), by `temperSet`, it counts k ("whole", as
 * decided since A3 r1: no wait, bold B1, LN167 R1), k - 1 ("fewer") or none ("waits").
 */
export function temperTiers(t: CourseTuning, k: number, set: boolean, stood: number, own: Tier): number {
  const counts = !set || t.temperSet === "whole" ? k : t.temperSet === "fewer" ? k - 1 : 0;
  return temperStep(t, counts, own) + stood * temperMore(t, counts, own);
}

/**
 * Whether a thing built this Work moves beside the course after the Work (`CourseCardData.beside`): a spike by its card
 * alone (the pool's Temper and Light the Room keep their blocks, bold B1 and B3), a thing that stands (the Lampstone) by
 * its card and the fork switch `lampFree` (fell-light's arm lamp-keeps-its-block turns it off).
 */
export function goesBeside(d: CourseCardData, t: CourseTuning): boolean {
  return d.beside === true && (d.kind !== "stands" || t.lampFree);
}
