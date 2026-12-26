// The run on the Site's plan, one plan for each of the three acts' floors (T4 round 2, the map unit; A4 joined the acts):
// synthesis 12.6's `MapRules` as written, with story 6.1 to 6.3's rows, kinds and words, and the three acts' rooms, rows
// and scenes (content/fights.ts). Core deals each act's map from that act's rooms alone (`kindPools`), so every act's
// floor has the same spine, spacing and kinds. The worked example of the whole plan is yard/games/stub-map/content/plan.ts.
//
// 2026-12-10, beast LN21, the owner: "this one should have a more normal map where it has branching paths in some sort
// of map of an SCP facility." 2026-12-10, beast LN22, the owner's golden rule: "you can see normal encounter, elite
// encounter, shop?, whatever your encounter types are. You can see that in advance and you can see the paths in
// advance." Every kind is shown by its word from the act's start; only the Unknown room hides what it is, on purpose.
//
// Rows: the bible counts the guard post at the foot of the stair as row 0 and the stair as row 12. The core counts from
// the first row a player chooses on, so `rows` is 11 and the bible's row n is the core's row n - 1; the stair, the act's
// boss, stands alone after the last row.

import type { MapRules } from "../../../packages/core/src/index.ts";
import { SMALL_FRY_ROOMS } from "./act1/index.ts";
import { FOLLOWS, GOT_OUT, KINDS, LOOSE, ONE_HAND, ONLY_ONES, OWN_ROWS, PEOPLE, SCENES } from "./fights.ts";
import { PEOPLE_MET } from "./units.ts";

/** The scenes played as he comes to a row, and the people they show, as the three acts write them (content/fights.ts). */
export { PEOPLE, SCENES };

// ---- the plan ----------------------------------------------------------------------------------------------------------

/** The plan of each act's floor (synthesis 12.6), as the core's `makeMap` makes it on every seed. */
export const PLAN: MapRules = {
  kinds: {
    // The pool's pieces, dealt as he enters, each no lower than its own row, a follow-up only after its first piece.
    fight: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 10, dealt: "entered" },
    // Each act's three Hard rooms, dealt as the plan is made: walked past, each sets its flag.
    hard: { does: { does: "fight", tier: "elite", cases: KINDS.hard }, word: "Hard fight", weight: 16 },
    // The Unknown rooms: a question mark until he stands in the room before it, and from there on what it is (as asked,
    // 2026-12-24: "from next door one sees what an Unknown is"). Its id is not the core's `unknown`, the kind a hidden stop
    // shows as (UNKNOWN_STOP), so a stop he has stood on is never read as one still hidden.
    odd: { does: { does: "fight", tier: "normal", cases: KINDS.odd }, word: "Unknown", weight: 5, hidden: true, dealt: "beside" },
    // A store room: a choice of two trophies, one taken or both left, and no fight. T5 r8, looker-first-timer F6: one
    // trophy at no cost was a choice no player leaves (LN319); two ask which fits the deck.
    stores: { does: { does: "prize", relics: 2 }, word: "Lockers", weight: 2 },
    // The bunk room: he sleeps, or Ruth reads three cards their pages, one or the other (story 6.4; T5 r9: three pages). The board waits on the
    // choice before the next row (core `StopDoes` either).
    // 2026-12-12, beast LN125, the maintainer: "the Rest room is one map kind { does: 'either', of: ['rest', 'study'] } in
    // place of two kinds under one word".
    rest: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 3 },
    // The vending machine in the corridor (2026-12-23).
    shop: { does: { does: "fence" }, word: "Shop", weight: 3 },
    // The spine's rooms, each one stop every path runs through: the cold open, the middle room, the last guard post.
    open: { does: { does: "fight", tier: "normal", cases: KINDS.open }, word: "Fight", weight: 0 },
    middle: { does: { does: "fight", tier: "normal", cases: KINDS.middle }, word: "Fight", weight: 0, named: true },
    // Worded as its mark is (the fight's cross), its room named in the line ("Cell Nine"). Regression (the looker-rules,
    // T7 r5, 2026-12-12): room 10a was titled "Guard post" under the fight's cross, a word the key does not have (ask
    // T7-post-word).
    post: { does: { does: "fight", tier: "normal", cases: KINDS.post }, word: "Fight", weight: 0, named: true },
  },
  last: { word: "Boss" },
  unknown: "Unknown",
  rows: 11,
  width: [3, 4],
  spacing: {
    // The Rest row under the stair is one bunk room every route runs through, after the last guard post: story 6.1's
    // table names it among the places "where every route meets". T5 r5 triage F5: as a row of three or four Rest rooms,
    // each only the way on to the boss and each reached from the one guard post, it was a chooser with one choice.
    through: { 0: "open", 5: "middle", 9: "post", 10: "rest" },
    beforeLast: ["rest"],
    // 2026-12-10, beast LN33, the owner: "settle the hard rooms from row 7 (spacing.from, counted from 0 at row 1: 6)".
    // 2026-12-21, beast LN729, the owner, in its place: "so in the Beast let's have one elite before the midpoint choke /
    // then 2 after"; LN730, his example of how near, loose: "maybe like 1-2 steps before". So the hard rooms stand from
    // row 4 (3 counted from 0), one or two rows before the middle room's, and `counts.hard.before` keeps one there.
    // No Rest, Shop or Lockers room on the bible's rows 2 and 3: he has no deck yet, and nothing is hurt.
    from: { odd: 1, hard: 3, rest: 3, shop: 3, stores: 3 },
    notTwice: ["hard", "rest", "shop", "stores"],
  },
  passed: LOOSE,
  scenes: SCENES,
  caseRows: OWN_ROWS,
  follows: FOLLOWS,
  // 2026-12-22: about two in three of the Unknown rooms are one hand long: a run's first is, and so is the next after a
  // fight (`apart`), and of the others every second one. They had been fights two times in three, and four runs in five
  // opened two such in a row. A room of a kind the run has not met comes first, and none twice in an act.
  some: { odd: { bps: 5000, apart: true, rooms: ONE_HAND } },
  // 2026-12-24: a run meets one of the small numbers in its first four rooms, and most meet two: the owner asked for "lesser known ones that would make for
  // good early hallway fights", and of four runs to row four one met none and three met one. A road of '?' rooms alone has its one at the next plain fight after them. The one he has not met, or met longest ago, comes first.
  early: [{ act: 1, kind: "fight", rooms: SMALL_FRY_ROOMS, before: 4, least: 1, most: 2, bps: 7500 }],
  // 2026-12-25: he asked for three SCPs in four, and that is to be so in each run and not on average: one act of a player's had people in seven rooms of
  // ten, the same guard in four of them, and the third room of the Offices held the three SCPs of the first two over again.
  again: { rooms: 2, gap: 2, few: PEOPLE_MET, share: 2500 },
  // 2026-12-25, the owner, BRIEF 5.161: "if you meet a SCP earlier in the run then you'll never meet that same SCP later in the run,
  // *unless* canonically there are multiple instances of it! If there's a named SCP in a cage, like an act 1 elite, you *can* encouter that
  // elite as a normal enemy later (scale for difficulty appropriate) as long as you don't fight it". Two an act at most, and each
  // somewhat more likely than another room, so that it is felt.
  meetsOnce: { who: ONLY_ONES, out: { rooms: GOT_OUT, likelier: 2, most: 2 } },
  // 2026-12-11, beast LN39: "Write the map's hard rooms as a count, counts: { hard: { least: 3, most: 3, ways: 2 } }":
  // three Hard rooms a floor, one for each of the act's Hard rooms, each reached by more than one way.
  // 2026-12-21, beast LN729 (the owner: "one elite before the midpoint choke / then 2 after"): one of the three before
  // the middle room's row (5, counted from 0), two after it. Each act's Hard room meant to stand before it has its own row
  // at 3 or 4 and its other two at 5 or more (`caseRows`), so the plan deals it there and the two after.
  // 2026-12-22: from each Hard room some way on meets a Rest before the last guard post (row 9), so none stands right
  // before it: three in four of the later ones led there with no Rest between, and whoever came hurt ended there. And no
  // room leads to a Hard room alone: half the maps had one that did, and it is where most runs that One to One ended died.
  // 2026-12-22, later: in Acts 2 and 3 a Rest stands before the middle room too, on more than one way. Two maps in five
  // had none, and Act 3 wore the test runs down room by room, 66 health at its first room and 19 at its fifth. Act 1's maps stay as they were.
  counts: {
    hard: { least: 3, most: 3, ways: 2, before: { row: 5, least: 1, most: 1 }, then: { kind: "rest", before: 9 }, chosen: true },
    rest: { ways: 2, before: { row: 5, least: 1 }, acts: [2, 3] },
  },
  // LN676 (the Mac's browser check of the hosted build, 2026-12-20): with only one way on, the run walked into the next
  // room without showing the plan, twice in Act 1 (the middle room and the last guard post, each the one stop of its
  // row). Every stop that is the one way on waits for his press once he has stood in a room of the act, so the plan is
  // shown before each room (LN379, the owner: a stretch with one way on is fine, as on Slay the Spire's maps); the act's
  // first room is still entered as the act opens. Undone by deleting this line.
  waits: ["rooms"],
};
