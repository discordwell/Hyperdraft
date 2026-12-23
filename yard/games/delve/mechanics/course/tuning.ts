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
  // 2026-12-23, as asked: "make the share A NUMBER PER ACT, from the fight's third turn, Hard only. Build Act 3 at a half
  // and Act 2 at a half." A third in Act 2 added 1.5 health a fight there, too little to be felt; from the fourth turn is
  // too late, for most fights are over by then. From turn two since later that day, with one more foe in each room
  // (content/second.ts): the strongest decks had felled an ordinary room by turn three or four, and half of them cost nothing.
  behindFrom: [0, 2, 2],
  behindPart: [0, 1 / 2, 1 / 2],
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
  // 2026-12-23: a plain fight chosen on the map pays one raise at the forge beyond what was dug, each place's own price as
  // it stands above. The harder fight paid it before (LN117, 2026-12-11), and pays its keepsake, its gold and its cards now
  // (LN45 (3), the owner: "if you're fighting tougher enemies, you get something for it").
  plainOre: [3, 4, 6],
  // 2026-12-22 (dig on): about a third of the ore a plain fight's seam holds (`seamOre`), and at most three times a fight,
  // about the whole seam again.
  digOnOre: [1, 2, 3],
  digOnMost: 3,
  // 2026-12-23: for each noise of the fight, her digs there counted (digon.ts). The fights of the strongest players on Hard make 4 to
  // 11 noise, most of them 9 in Act 1, and a dig's ore is worth about 20 of his health to their decks in Act 1, 45 in Act 2 and 100 in
  // Act 3: so it is taken after a quiet fight, once or not at all after a common one, and left after a loud one.
  // What his health costs (2026-12-22): at the Great Tor's door on Hard, eleven decks lost 9 more to one with 100 health more, 19 with
  // 240, and half their runs with 600. In Act 2 half the decks fell the Mason before he who waits strikes, whatever he has, and the
  // others lose far more; in Act 3 nothing under about 300 was felt. Health alone, and no harder hits: those grew unseen, and cost
  // next to nothing until they cost the run.
  // 2026-12-23, later: played three ways by the player free to choose its cards, on the same starts: never digging on won 20 of 42 runs,
  // digging by its own reckoning 26 of 44, always digging 1 of the first 7. So it is a choice at this price.
  digOnHealth: [2, 5, 8],
  dead: [],
  wallOffers: 2,
  // The roads (T3 rounds 5 and 6, synthesis 6.1 and 16.4; the decided rule is synthesis/r6/rules/Y.json): each value is
  // the fork's as-decided arm. Forks mason-blow and temper-step (bible/forks.json) read every key below.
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
  temperPer: 6,
  // A4 r2 (2026-12-18; LN456: "Every edge counting makes the count larger, so set the steps on measurement, down from
  // strong"): flat, so its steps are 2, 4 and 6 tiers, 2 for each edge to its right. Measured on the reference player's
  // whole Hard runs, 200 dev seeds an arm, Temper added as the run starts (run/results/A4/r2/p0/author-act-two.md): under
  // "every", 2, 6, 12 won 32.0% taking cards and 47.5% with none taken after it (1 run lost in Act 1 and 1 in Act 2 of
  // 200: strong); 2, 4, 6 won 18.5% and 22.0%, beside the starter's 20.0%, Drive Home's 16.0% and the Fold's 15.0%
  // added the same way; 1, 3, 6 won 12.0% and 20.5%; 1, 2, 3 won 2.0% (a Temper the player lays where it pays less than
  // the block it takes). On 200 confirm seeds 2, 4, 6 won 17.5% and A3's card bar at 2, 6, 12 18.0%: paired, -0.5
  // [-7.4, +6.4] points, so the count changed and the strength did not.
  temperShape: "flat",
  // 2026-12-23: a tier in its first Work, and `temperPer` for each edge once more in each after (standing.ts `temperTiers`).
  // Its decks ended 74 in 100 of Act 1's hard rooms on turn one with 2 for each edge at every Work, and were spent by Act
  // 3. Counted 2026-12-23 on 35 of Act 1's hard rooms and 36 fights of Act 3 from doors of Edge decks with Temper, the
  // reference player, Hard: turn-one wins in Act 1, health lost there, health lost in Act 3 and runs ended there: before 26,
  // 3.6, 26.1, 8; a tier and then 4 an edge 1, 7.0, 29.9, 7; a tier and then 6 1, 5.5, 26.5, 6; 2 tiers first 10 turn-one wins.
  temperGrows: true,
  temperFirst: 1,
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

const tunings = new WeakMap<Game, CourseTuning>();
/** The course's tuning in this game: the content's `tuning.mech.course` over the defaults, put together once a game. */
export function courseTuning(game: Game): CourseTuning {
  const known = tunings.get(game);
  if (known !== undefined) return known;
  const own = (game.content.tuning as Partial<DelveTuning>).mech?.["course"] as Partial<CourseTuning> | undefined;
  const base = own === undefined ? COURSE_TUNING : { ...COURSE_TUNING, ...own };
  const t = playsDeal(game, "you-broke-it") ? { ...base, toppleWalls: 1 } : base;
  tunings.set(game, t);
  return t;
}
