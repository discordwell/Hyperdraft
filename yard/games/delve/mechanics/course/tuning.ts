// The course's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (sections 2, 4.2,
// 8.1). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.course`, so an override or a variant file reaches each by path; the module reads them through
// `courseTuning`, never from this constant.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { CourseTuning } from "../types.ts";
import type { DelveTuning } from "../x4b.ts";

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
  wallFlat: "keeps",
  wallsFirst: true,
  batter: 2,
  spikeWidth: 1,
  seamMetal: [2, 3, 4],
  seamOre: [4, 6, 8],
  digReach: 1,
  seamPays: "by-ore",
  lodeHeard: true,
  fellDark: "strike",
  fellShy: true,
  lampFree: false,
  litTier: 0,
  // The simulation's Ravenous: each hit of an unlit night thing in the Salt deals 3 more (sim.ts `foesTurn`).
  ravenous: 3,
  forgeOre: [4, 6, 8],
  dead: [],
};

/** The course's tuning in this game: the content's `tuning.mech.course` over the defaults. */
export function courseTuning(game: Game): CourseTuning {
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["course"] as Partial<CourseTuning> | undefined;
  return own === undefined ? COURSE_TUNING : { ...COURSE_TUNING, ...own };
}
