// The course's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (sections 2, 4.2,
// 8.1). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.course`, so an override or a variant file reaches each by path; the module reads them through
// `courseTuning`, never from this constant.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { CourseTuning, DelveTuning } from "../types.ts";

export const COURSE_TUNING: CourseTuning = {
  magnitude: [3, 5, 8, 12, 24],
  magnitudePast: 10,
  dig: [1, 2, 3, 4, 7],
  digPast: 2,
  lengths: [4, 5, 6],
  cap: 8,
  draw: "over",
  drawOver: 2,
  drawFixed: 5,
  firstHand: 2,
  // T5 r1 closed fork fell-turn on its arm flat-wall-leaves (bible/forks.json; results/T5/r1/p1/triage.md): a drystone
  // wall at no health goes to the discard pile; a spike that is a wall still keeps its block.
  wallFlat: "leaves",
  // T5 r1 closed fork walls on its arm guard-first: Guard takes a hit before the walls do.
  wallsFirst: false,
  batter: 2,
  spikeWidth: 1,
  seamMetal: [2, 3, 4],
  seamOre: [4, 6, 8],
  digReach: 1,
  seamPays: "by-ore",
  lodeHeard: true,
  fellDark: "strike",
  fellShy: true,
  // T5 r1 closed fork fell-light on its arm lamp-free: a Lampstone holds its block only for the Work it is laid, then
  // stands beside the course and still lights. It was the meadow's rule; T3 round 3 (LN53) made it every place's, so the
  // switch asks no place (synthesis 2.5, promise 5).
  lampFree: true,
  litTier: 0,
  // The simulation's Ravenous: each hit of an unlit night thing in the caves deals 3 more (sim.ts `foesTurn`).
  ravenous: 3,
  // T5 r1 closed fork dig-price on its arm forge-cheaper: a tier costs 3, 4 or 6 ore of the place's metal.
  forgeOre: [3, 4, 6],
  dead: [],
  // The roads (T3 rounds 5 and 6, synthesis 6.1 and 16.4; the decided rule is synthesis/r6/rules/Y.json): each value is
  // the fork's as-decided arm. Forks mason-blow and temper-step (bible/forks.json) read every key below.
  // T5 r8 closed fork mason-blow on its arm strike-base (bible/forks.json; the run's results/T5/r8/p1/fixer.md, on
  // LN109's starter): a drystone wall built while the Fold stands strikes at once for its own mend alone (the mason 83.0%
  // of Hard runs and 1.5 points over the cairn road's 81.5%, against 90.5% and 9.0 as round 6 had it, "whole").
  foldFresh: "base",
  foldShape: "rising",
  toppleFold: 0,
  // T5 r8 closed fork temper-step on its arm two-a-step: Temper's steps are 2, 6 and 12 tiers (the smith 97.5% of Hard
  // runs, the Great Tor, the Mason and the King felled on their first Work in 5.5%, 3.0% and 0% of runs, against 99.5%
  // and 4.0%, 7.0% and 18.5% at 3 a step).
  temperPer: 2,
  temperRings: true,
  temperBar: "worked",
  // LN92 (4) (2026-12-11, the maintainer): Temper's wait is one arm of a fork whose other arms lie between never and
  // often, with no rule that forbids a first-Work kill (LN74). As decided here, between the two T3 read: one step fewer
  // in the Work it is set (the T3 r6 referee's finding 5 names it); T5 settles it (LN93).
  temperSet: "fewer",
};

/** The course's tuning in this game: the content's `tuning.mech.course` over the defaults. */
export function courseTuning(game: Game): CourseTuning {
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["course"] as Partial<CourseTuning> | undefined;
  return own === undefined ? COURSE_TUNING : { ...COURSE_TUNING, ...own };
}
