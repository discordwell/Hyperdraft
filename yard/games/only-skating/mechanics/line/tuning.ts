// The line's numbers and switches at the draft numbers of docs/yard/only-skating/mechanic/synthesis.md (sections 2.2,
// 2.3, 7.1, 8 and 13.3). A3 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.line`, so an override or a fork's arm reaches each by path; the module reads them through
// `lineTuning`, never from this constant. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { LineTuning, SkateGameTuning } from "../types.ts";

export const LINE_TUNING: LineTuning = {
  // 2026-12-13, LN263 and LN264: the owner's 720, four half turns, built first exactly as given
  seven20: 4,
  // 2.3: a quarter more a half turn, four times at the 720, a half more each half turn past it; fork step-720.
  spinStep: 0.25,
  at720: 4,
  pastStep: 0.5,
  step720: "four",
  curveAt720: 3,
  // 2.3, fork unwind.
  unwind: "half",
  // 2.2, promise 8.
  closing: 2,
  // 2.2, promise 26.
  spotBonus: 2,
  // Section 8: a fix adds 3 to a trick, 1 to a reader's step, 3 Block to a cover card.
  fix: { adds: 3, per: 1, block: 3 },
  // 13.3's forks, each at its built arm.
  holdReader: "spent",
  quickLine: "six",
  scoutTwice: "all",
  drawGrows: "flat",
  ridePays: "gifts",
  // 2.3 and 15.7: the second spin trick of a turn (LN346 names the switch the T3 simulation never set).
  bellMetal: "second",
  // 4.1: a bail in front of a Provost costs 8 more.
  exampleCost: 8,
  // Section 8's twelve parts, the line's share of them.
  parts: {
    trucksBlock: 2,
    shrineNose: 3,
    trenchWheels: 2,
    kicktailBlock: 1,
    patchworkKinds: 4,
    patchworkMore: 0.25,
    wirePadsKeeps: 1 / 3,
    slateGrip: 1,
    crackedDeck: 1,
    hookBearings: 2,
  },
};

/** The line's tuning in this game: the content's `tuning.mech.line` over the defaults. */
export function lineTuning(game: Game): LineTuning {
  const own = (game.content.tuning as Partial<SkateGameTuning>).mech?.line as Partial<LineTuning> | undefined;
  return own === undefined ? LINE_TUNING : { ...LINE_TUNING, ...own };
}
