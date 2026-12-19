// The slope, one page an act (T4 unit pack, round 1, 2026-12-19): the map of draft-2 11.1 as synthesis 12 keeps it
// ("The map (11.1): as written"), with the story's words for each kind (bible/story.ts, the page's key) and 12's count
// of Unknowns (LN2043). Core's `makeMap` makes it from the run's seed as each act starts; the act's own cases fill it.
//
// Rows count from 0 as core counts them: draft-2's row n is row n - 1 here. Row 1 (here 0) is the act's three plain
// fights, its cold opens; row 11 (here 10) is rests; the boss stands alone after it.
//
// - A plain fight draws the act's plain cases, and a hard fight its hard ones (core `kindPools`). A hard fight stands
//   from draft-2's row 3, at least two a page, each reached by two ways or more, so a plain way stands beside it on the
//   board (`content.board-ways`, row B5.24-harder-offered).
// - An Unknown is an event stop (core `eventAt`; ask T3-ways in its smallest form): a stop that pays nothing of the
//   chassis's own, whose ways are the fall's forced offers (mechanics/fall/gang.ts). The act's pool is the story's
//   five, four and three; a page holds at most two, so even Act 3's draw is a draw (synthesis 12; LN2043, LN2015). It
//   is hidden on purpose: the page shows it as an Unknown until it is reached, and what it holds is dealt then.
// - The Treasure is one of three keepsakes, or none. The cleaners are core's Fence: cards, keepsakes and a clean-out.
//   The Rest is a rest or a practice, one or the other.
// - Weights are the simulation's (draft-2 11.1): where the spacing lets a kind stand, how often it is drawn.
//
// No scene is played by row yet (the den at 1.5, the midpoint at 6 and the late scene at 11 of draft-2 11.1): each
// needs its pictures, and the run's report lists them as left.

import type { MapRules, StopKindDef } from "../../../packages/core/src/index.ts";
import { STOP } from "./keys.ts";

/** Each kind of stop, as the page's key words it (story `page/key/*`) and as draft-2 11.1 sets it. */
export const KINDS: Readonly<Record<(typeof STOP)[keyof typeof STOP], StopKindDef>> = {
  [STOP.fight]: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 46 },
  [STOP.hard]: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 12 },
  [STOP.unknown]: { does: { does: "prize" }, word: "Unknown", weight: 22, hidden: true },
  [STOP.treasure]: { does: { does: "prize", relics: 3 }, word: "Treasure", weight: 6 },
  [STOP.shop]: { does: { does: "fence" }, word: "Shop", weight: 6 },
  [STOP.rest]: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 14 },
};

/** How many Unknown stops a page holds at most (synthesis 12; LN2043). */
export const UNKNOWNS_A_PAGE = 2;
/** How many hard fights a page holds at least, and by how many ways each is reached (draft-2 11.1 `counts`). */
export const HARD_A_PAGE = { least: 2, ways: 2 } as const;

export const MAP: MapRules = {
  kinds: KINDS,
  last: { word: "Boss" },
  unknown: "Unknown",
  // Eleven rows of stops before the boss; two or three a row.
  rows: 11,
  width: [2, 3],
  spacing: {
    first: [STOP.fight],
    beforeLast: [STOP.rest],
    notTwice: [STOP.hard, STOP.rest, STOP.shop, STOP.treasure],
    // Draft-2's rows, less one: a hard fight and a rest from row 3, the cleaners from row 2, the Treasure from row 5,
    // an Unknown from row 2.
    from: { [STOP.hard]: 2, [STOP.rest]: 2, [STOP.shop]: 1, [STOP.treasure]: 4, [STOP.unknown]: 1 },
  },
  counts: { [STOP.unknown]: { most: UNKNOWNS_A_PAGE }, [STOP.hard]: HARD_A_PAGE },
};
