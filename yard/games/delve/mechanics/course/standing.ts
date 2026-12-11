// The three roads' counts (docs/yard/delve/mechanic/synthesis.md 2.4, 6.1; T3 rounds 5 and 6, LN44, LN71, LN73;
// LN92 (2) and (4)), in one place: the Work fires them (work.ts), the leaf prices them (value.ts), and the words, the
// forecast and the client say them. Each count is a read of state the course already keeps, or of the row it is
// handed. The T4 architect wrote this file whole (round 4, 2026-12-10); a unit that needs it changed says so to the
// integrator and works to it as written.

import type { Built, CourseCardData, CourseOp, CourseState, CourseTuning, FeedKind, Tier } from "../types.ts";

/** The rise of a count (round 5): k(k+1)/2, so 0, 1, 3, 6, 10 for k = 0..4; nothing for a count under one. */
export function rise(k: number): number {
  return k <= 0 ? 0 : (k * (k + 1)) / 2;
}

/** A thing that stands on the course now: on a block (`at` >= 0) and not lying flat. Beside the course is not on it. */
export const onCourse = (b: Built): boolean => b.at >= 0 && !b.flat;

/**
 * How many things of kind `kind` stand on the course now (`feeds`): a Cairn built to the left of the card that reads it
 * in the same Work counts (the Work built it first), one laid to its right does not yet, and neither does one beside the
 * course, one lying flat, or a drystone wall at no health (it has left `c.built`).
 */
export function fedCount(c: CourseState, data: (card: string) => CourseCardData, kind: FeedKind): number {
  return c.built.filter((b) => onCourse(b) && data(b.card).feeds === kind).length;
}

type DriveOp = Extract<CourseOp, { readonly op: "hitStanding" }>;
type FoldOp = Extract<CourseOp, { readonly op: "foldMend" }>;

/** Drive Home's hits in sizes as it fires (promise 25): `base + rise(c)`, c its kind standing: 1, 2, 4, 7, 11 for 0 to 4 Cairns. */
export function driveTimes(op: DriveOp, c: CourseState, data: (card: string) => CourseCardData): number {
  return op.base + rise(fedCount(c, data, op.count));
}

/**
 * The Fold's steps (promise 28): its counted walls k are the walls of its kind standing from the `from`th on, so with
 * `from` 2 the steps are 0, 1, 3, 6 for 1 to 4 walls (round 6), and k*k under `foldShape` "square". A wall mends this
 * many times the Fold's own M more.
 */
export function foldSteps(op: FoldOp, c: CourseState, data: (card: string) => CourseCardData, t: CourseTuning): number {
  const k = Math.max(0, fedCount(c, data, op.count) - (op.from - 1));
  return t.foldShape === "square" ? k * k : rise(k);
}

/**
 * Whether a laid card is a worked edge (Temper's count, round 5): an edge whose instance tier is above the starter's,
 * or under `temperBar` "place" at the place's own metal or better (`seamMetal`, the fight's seam). Its instance tier,
 * not the tier it fires at: a tier gained in the Work does not work an edge.
 */
export function isWorked(card: { readonly kind: CourseCardData["kind"]; readonly tier: Tier }, t: CourseTuning, starterTier: Tier, seamMetal: Tier): boolean {
  if (card.kind !== "edge") return false;
  return t.temperBar === "place" ? card.tier >= seamMetal : card.tier > starterTier;
}

/**
 * Temper's tiers for k worked edges (promise 29): `temperPer` times rise(k) once it stands beside the course (2, 6, 12
 * for 1 to 3 at `temperPer` 2, as T5 r8 closed fork temper-step); in the Work it is set (`set`), by `temperSet`:
 * rise(k - 1) ("fewer", as decided), nothing ("waits"), or rise(k) ("whole").
 */
export function temperTiers(t: CourseTuning, k: number, set: boolean): number {
  const steps = !set || t.temperSet === "whole" ? k : t.temperSet === "fewer" ? k - 1 : 0;
  return t.temperPer * rise(steps);
}

/**
 * Whether a thing built this Work moves beside the course after the Work (`CourseCardData.beside`): Temper and Light
 * the Room by their card, the Lampstone by its card and the fork switch `lampFree` (fell-light's arm
 * lamp-keeps-its-block turns it off).
 */
export function goesBeside(d: CourseCardData, t: CourseTuning): boolean {
  return d.beside === true && (d.kind !== "stands" || t.lampFree);
}
