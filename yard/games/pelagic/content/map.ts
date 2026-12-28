// The slope: one page an act, made from the run's seed as the act starts (core `makeMap`), with the act's own fights on
// it. Eleven rows of two or three stops, then the boss alone. The first row is plain fights, side by side, and the last
// is rests. Rows count from 0 here, as core counts them.
//
// - A hard fight always has a plain way beside it: two or more a page, each reached by two ways or more.
// - An Unknown pays nothing by itself: its ways are the fall's forced offers (mechanics/fall/gang.ts), and what it holds
//   is dealt as it is reached. The act's pool is five, four and three of them, so two a page at most leaves a draw.
// - A Treasure is one of three keepsakes, or none. A Rest is a rest or a practice, one or the other.
// - Every way down Act 1 comes by the place where things from the dead whale lie, on its third row: one of three that
//   change a rule of the sea for the run, or none (the lead's brief, 2026-12-28).

import type { MapRules, StopKindDef } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { fightId } from "./fights.ts";
import { STOP } from "./keys.ts";

/** What may lie there, by the keepsakes' keys (keepsakes.ts). Nothing says what a thing goes with. */
export const FROM_THE_WHALE = ["abalone", "crab-pot", "harpoon-head", "oil-flask", "glass-eye", "pocket-watch", "cairn", "hollow-stone", "ambergris", "divers-weight", "warm-stone", "lantern-shard"] as const;
const WHALE_ROW = 2;

/** Each kind of stop: what it does, its word on the page's key, and how often it is drawn where it may stand. */
export const KINDS: Readonly<Record<(typeof STOP)[keyof typeof STOP], StopKindDef>> = {
  [STOP.fight]: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 46, dealt: "entered" },
  [STOP.hard]: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 12, dealt: "entered" },
  [STOP.unknown]: { does: { does: "prize" }, word: "Unknown", weight: 22, hidden: true },
  // Drawn nowhere: it stands where the spacing names it, and there alone.
  [STOP.whale]: { does: { does: "prize", relics: 3, relicsOf: FROM_THE_WHALE.map((k) => relicId(idOf(k))) }, word: "From the whale", weight: 0, acts: [1] },
  [STOP.treasure]: { does: { does: "prize", relics: 3 }, word: "Treasure", weight: 6 },
  [STOP.shop]: { does: { does: "fence" }, word: "Shop", weight: 6 },
  [STOP.rest]: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 14 },
};

/** How many Unknowns a page holds at most. */
export const UNKNOWNS_A_PAGE = 2;
/** How many hard fights a page holds at least, by how many ways each is reached, and that every stop before one has another way on. */
const HARD_A_PAGE = { least: 2, ways: 2, chosen: true } as const;
/** Every page holds a shop. One in eleven had none, and an act's catch was then good for nothing. */
const SHOPS_A_PAGE = { least: 1 } as const;

export const MAP: MapRules = {
  kinds: KINDS,
  last: { word: "Boss" },
  unknown: "Unknown",
  rows: 11,
  width: [2, 3],
  spacing: {
    first: [STOP.fight],
    beforeLast: [STOP.rest],
    notTwice: [STOP.hard, STOP.rest, STOP.shop, STOP.treasure],
    // The first row each may stand on: the shop and an Unknown the second, a hard fight and a rest the third, a Treasure
    // the fifth.
    from: { [STOP.hard]: 2, [STOP.rest]: 2, [STOP.shop]: 1, [STOP.treasure]: 4, [STOP.unknown]: 1 },
    through: { [WHALE_ROW]: STOP.whale },
  },
  counts: { [STOP.unknown]: { most: UNKNOWNS_A_PAGE }, [STOP.hard]: HARD_A_PAGE, [STOP.shop]: SHOPS_A_PAGE },
  // A fight is dealt as she enters its stop (`dealt`): one this act's road has not met while there is one, then the one
  // met longest ago, never the one just fought. Dealt as the page was made, two roads in five met one hunt three times.
  apart: true,
  // The Tiger Shark is a hunt over food, and wants a floor that can spare some: from the fourth stop on. So do the plain ones
  // of Acts 2 and 3 that ask the most of a deck fresh from a boss: it paid 24 to 28 health in these two of Act 2 and half of
  // that in the middle of the act (the strongest player on Hard, 2026-12-25).
  caseRows: { [fightId("a1-tiger")]: 3, [fightId("a2-cookies")]: 3, [fightId("a2-blackfish")]: 3, [fightId("a3-wavers")]: 3, [fightId("a3-carrier")]: 3 },
  // A stop with one way on waits for a press, so the slope is seen after each stop: a Rest that led straight into the
  // next fight showed nothing of the rest.
  waits: ["rooms"],
};
