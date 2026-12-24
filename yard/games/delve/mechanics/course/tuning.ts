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
  fellDark: "unread",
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
  // next to nothing until they cost the run. 2026-12-23: a hit harder for each 20 of it (noise/tuning.ts `moreAHit`), and his page shows it grow.
  // 2026-12-23, later: played three ways by the player free to choose its cards, on the same starts: never digging on won 20 of 42 runs,
  // digging by its own reckoning 26 of 44, always digging 1 of the first 7. So it is a choice at this price.
  digOnHealth: [2, 5, 8],
  dead: [],
  wallOffers: 2,
  // The roads (T3 rounds 5 and 6, synthesis 6.1 and 16.4; the decided rule is synthesis/r6/rules/Y.json): each value is
  // the fork's as-decided arm. Forks mason-blow and temper-step (bible/forks.json) read every key below.
  foldShape: "rising",
  toppleFold: 0,
  // 2026-12-23, as asked: Temper's size grows with its own metal, "at stone small, at roots-metal as high as today", and its number climbs "in
  // steps one can see coming, never from 8 to 156". One step in the Work it is laid and once more in each after, however many edges are
  // there: a stone Pick beside a stone Temper hits for 8, 12, 24, 36. Before, a tier and then 6 for each edge a Work: 8, 156, 324.
  // Act 1 on Hard, the quick player, 36 runs a form: an ordinary fight cost 3.3 health in 2.3 turns before and costs 8.0 in 2.6 so, where the
  // other five pairs pay 4.0 to 11.0 in 2.9 to 4.1. With 2 at stone it cost 3.1.
  temperPer: [1, 1, 2, 4, 8],
  temperShape: "same",
  // 2026-12-23, later, as asked: above stone it gains more each turn than it starts with ("counts late"); it had gained 1, 1, 2, 4, 8. On Hard
  // the strongest player won 1 of 14 runs that opened with it and 5 of 14 of the same starts with a card of its own choice, and Act 2 was where
  // it fell short. What a tool beside a level 2 Temper hits for on turns one to four: a stone Pick 12, 48, 84, 120 (it was 12, 36, 60, 84), a
  // level 2 Pick 24, 60, 96, 132 (24, 48, 72, 96). Beside a stone one a stone Pick still hits for 8, 12, 24, 36.
  temperGrows: [1, 1, 3, 6, 12],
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
