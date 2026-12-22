// The course's numbers and switches at the draft numbers of docs/yard/delve/mechanic/synthesis.md (sections 2, 4.2,
// 8.1). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.course`, so an override or a variant file reaches each by path; the module reads them through
// `courseTuning`, never from this constant.

import type { Game } from "../../../../packages/core/src/index.ts";
import { playsDeal } from "../../../../packages/core/src/index.ts";
import type { CourseTuning, DelveTuning } from "../types.ts";

export const COURSE_TUNING: CourseTuning = {
  magnitude: [3, 5, 8, 12, 24],
  // Promise 4 ("stacks") and stack.second-use: a tier past roots-metal adds the ladder's last step, so a second gained tier
  // is worth at least the first from every tier. At 10 and 2, a lake-iron card's first gained tier added 12 M and 3 D and
  // its second 10 and 2 (A1 r1 verifier finding 7); `tuningFaults` holds the floor.
  magnitudePast: 12,
  dig: [1, 2, 3, 4, 7],
  digPast: 3,
  lengths: [4, 5, 6],
  // A3 r1 cap 1 (2026-12-12; synthesis section 2, bold B8): the course has no top, so a prop always adds its blocks. 0 is
  // no top (types.ts `CourseTuning.cap`); it was 8.
  cap: 0,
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
  // LN117 (2026-12-11, the maintainer; LN45 (3), the owner: "if you're fighting tougher enemies, you get something for
  // it"): a harder fight pays ore worth about one working at the forge beyond what was dug, in its place's metal. A
  // first number, each place's own forge price as it stands above; A2 tunes it.
  harderOre: [3, 4, 6],
  // 2026-12-22 (dig on): about a third of the ore a plain fight's seam holds (`seamOre`), and at most three times a fight,
  // about the whole seam again.
  digOnOre: [1, 2, 3],
  digOnMost: 3,
  // 2026-12-22: one dig after each fight of an act (three or four) is to cost about 7 health at its boss's, two about 15, and
  // three the run as often as not. At the Great Tor's door on Hard, eleven decks lost 9 more to one with 100 health more, 19
  // with 240, and half their runs with 600. In Act 2 half the decks fell the Mason before he who waits strikes, whatever he
  // has, and the others lose far more; in Act 3 nothing under about 300 was felt. Health alone, and no harder hits: those
  // grew unseen, and cost next to nothing until they cost the run. An act's first dig also brings the foe itself (16 health in
  // Act 1, at most 57 in Act 2, 54 in Act 3), and still adds less than the second.
  digOnHealth: [[20, 40, 90], [70, 130, 250], [100, 160, 500]],
  dead: [],
  wallOffers: 2,
  // The roads (T3 rounds 5 and 6, synthesis 6.1 and 16.4; the decided rule is synthesis/r6/rules/Y.json): each value is
  // the fork's as-decided arm. Forks mason-blow and temper-step (bible/forks.json) read every key below.
  // T5 r8 closed fork mason-blow on its arm strike-base (bible/forks.json; the run's results/T5/r8/p1/fixer.md, on
  // LN109's starter): a drystone wall built while the Fold stands strikes at once for its own mend alone (the mason 83.0%
  // of Hard runs and 1.5 points over the cairn road's 81.5%, against 90.5% and 9.0 as round 6 had it, "whole").
  // T5 r9 (2026-12-11, the fixer; looker-rules R1, LN90: a reading from a player that misses the plain play is not
  // trusted until the play is mended) read it again with the mended player: strike-base leaves the mason at 79.0%, 13
  // points under the cairn road's 92.0%, and "whole" at 90.0%, 2 under, with 30.9% of its Works at height laying no card
  // against 28.1%. Neither holds clause (a); "whole" keeps the mason a rival road that wins (LN73) with the larger swing,
  // so it is written back (the run's results/T5/r9/p0/fixer.md).
  foldFresh: "whole",
  foldShape: "rising",
  toppleFold: 0,
  // T5 r8 closed fork temper-step on its arm two-a-step: Temper's steps are 2, 6 and 12 tiers (the smith 97.5% of Hard
  // runs, the Great Tor, the Mason and the King felled on their first Work in 5.5%, 3.0% and 0% of runs, against 99.5%
  // and 4.0%, 7.0% and 18.5% at 3 a step). A3 r1 (bold B1, LN167 R1): arm 1 is 2 and arm 2 is 1, the first lift taken
  // away (R1: "step temperPer to 1 before any other lift is taken away").
  // The A3 r1 fixer (2026-12-12; LN138, LN145, LN167 R1, bold.far-stronger): 1, so its steps are 1, 3 and 6 tiers. At 2
  // Temper carried the starter raised to tier 2 by itself, +40.5 health a fight over the median card, 2.2 times the next
  // (Cairn, +18.0) against the line's 1.6 (run/lab/strength-tiers.md), and the fitted player took it on every offer.
  // A3 r2 (bold R1; LN295, LN296, LN297, LN300, LN301, LN302; the revise brief: a card that wins a run by itself keeps
  // its height and is made to need arranging): with the count arranged (`temperBar` "card" below) the step is 2 again.
  // Measured on the measuring player's whole Hard runs from the starter with Temper (run/results/A3/r2/p0/revise.md):
  // with no card taken after it, 9 of 100 won at "card" and 2 (47 of 100 under the old bar at 1); taking cards as it
  // goes, 55 of 100 (32 of 100 under the old bar at 1).
  temperPer: 2,
  // A4 r2 (2026-12-18; LN456: "Every edge counting makes the count larger, so set the steps on measurement, down from
  // strong"): flat, so its steps are 2, 4 and 6 tiers, 2 for each edge to its right. Measured on the reference player's
  // whole Hard runs, 200 dev seeds an arm, Temper added as the run starts (run/results/A4/r2/p0/author-act-two.md): under
  // "every", 2, 6, 12 won 32.0% taking cards and 47.5% with none taken after it (1 run lost in Act 1 and 1 in Act 2 of
  // 200: strong); 2, 4, 6 won 18.5% and 22.0%, beside the starter's 20.0%, Drive Home's 16.0% and the Fold's 15.0%
  // added the same way; 1, 3, 6 won 12.0% and 20.5%; 1, 2, 3 won 2.0% (a Temper the player lays where it pays less than
  // the block it takes). On 200 confirm seeds 2, 4, 6 won 17.5% and A3's card bar at 2, 6, 12 18.0%: paired, -0.5
  // [-7.4, +6.4] points, so the count changed and the strength did not.
  temperShape: "flat",
  temperRings: true,
  // A3 r2 (bold R1; LN297, LN301, LN302): a worked edge was one a card worked, and no metal worked one: the forge's
  // raises of the starter's own edges fed Temper for free, and the run was a cruise once they came (47 of 100 Hard runs
  // won from the starter with Temper and no card after it under the metal bar at step 1, 9 of 100 under the card's).
  // A4 r2 (2026-12-18; LN445, LN449, LN456): no card marks an edge any more, so Temper counts what stands on the row:
  // every edge to its right. Of LN456's two counts, the edges raised at the forge ("raised") brought back the cruise the
  // earlier rounds ruled metal out for: at step 2 it lost 84 runs of 200 in Act 1 and 20 in Act 2 taking cards (the
  // starter alone 70 and 58), hard at first and easy once the forge raised the starter's own edges, and won 36.0% with
  // no card taken after it against 21.5% taking cards. Every edge moves its losses late (27, 58, 78 at 2, 4, 6, where
  // the starter loses 70, 58, 32), needs no word but "edge" on any card, and still gives the smith a reason to take
  // edges late.
  temperBar: "every",
  // LN92 (4) (2026-12-11, the maintainer): Temper's wait is one arm of a fork whose other arms lie between never and
  // often, with no rule that forbids a first-Work kill (LN74). A3 r1 (2026-12-12; synthesis cap 3, bold B1, LN167 R1:
  // "Build 'no wait' and 'every Temper counts' as switches of their own beside temperPer"): no wait, "whole". Its arms
  // are read in the run's results/A3/r1/p1/author-1-p-roads.md.
  // A4 r2 (2026-12-18; LN456, LN438): kept "whole" under the bar "every". Read on 200 dev seeds, Hard, the reference
  // player, Temper added, Act 1's offers at stone: "whole" won 29.5% losing 26 runs in Act 1, beside Drive Home's 28.0%
  // and 72; "fewer" 27.0% and 47; "waits" 18.0% and 52. LN167 R1 keeps the lifts while Temper is no stronger than the
  // other roads; its easy opening against LN438 is A6's to weigh (run/results/A4/r2/p0/author-act-two.md).
  temperSet: "whole",
  // A3 r1's switches (types.ts CourseTuning). Cap 4 (2026-12-12; synthesis section 2, LN167 R1 "every Temper counts"):
  // every Temper standing lifts the edges to its right and the lifts add. Cap 5 (synthesis section 2; R3 stands, LN111):
  // every Fold standing counts, mends and rings. B12's draw is P-rules's.
  temperCopies: "add",
  foldCopies: "add",
  drawPerFound: 0,
  // A3 r2 (bold R12): built at 0, so the course's length is the place's until LN303's measure sets it (LN298).
  widthPerFound: 0,
};

/** The course's tuning in this game: the content's `tuning.mech.course` over the defaults. */
export function courseTuning(game: Game): CourseTuning {
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["course"] as Partial<CourseTuning> | undefined;
  const t = own === undefined ? COURSE_TUNING : { ...COURSE_TUNING, ...own };
  return playsDeal(game, "you-broke-it") ? { ...t, toppleWalls: 1 } : t;
}
