// 2026-12-10, LN46, the owner: "Show that the side walls are all blocked off and make it visually obvious, kind of,
// what you're doing." Each act is a layer dug down from the house: a row is a band of depth, a stop a cell beside the
// tunnels, and the boss waits at the bottom. LN28 (the maintainer): the run layer is the story's own, with the house
// reached as a stop. Every kind is shown by its word from the act's start; nothing is hidden on purpose.
//
// Rows count from 0, as the core counts. Row 0 is the act's cold open alone, one of its three (A4), so the run's first
// fight is a first minute's fight (T5's measures read Wolves at the Door, one of the meadow's three). Row 3 is one of the act's middle fights alone, where the middle band's scene plays on
// every path (12.1). Row 5, the row before the boss, is the bunk alone (12.1), which every path runs through: a row of
// two or three bunks offered a choice of the same (A1 r1 verifier finding 3; WORDS.md rule 8). The boss stands after it.

import type { MapRules } from "../../../packages/core/src/index.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { EVENT_SAYS } from "./events.ts";
import { CASE_ROWS, COLD_OPENS, MIDDLES } from "./fights.ts";

const ROW = { call: 0, middle: 3, late: 5 } as const;

// ---- the plan --------------------------------------------------------------------------------------------------------

/**
 * Keld's bench: the three things she makes from stone (12.1; story 6.2). A3 r1 (the synthesis 6 and its decision 10): a
 * Cairn, a Drystone Wall or a Lampstone, the three standing kinds a road counts. The wall and the Lampstone are starter
 * kinds, which no reward offers (LN77), so the bench is where a deck finds a second of either; Hone is a reward's now.
 * A4 r3 (2026-12-19; LN469, LN480): the bench is an event of the pool now, and these are the cards the events make, each
 * for a price or on a gamble (content/events.ts: Keld's Bench makes the Cairn and the wall, A Lampstone Seam the Lampstone).
 */
export const BENCH: readonly KindKey[] = ["cairn", "wall", "lamp"];

/**
 * The plan of every act (12.1), as the core's `makeMap` makes it on every seed: five kinds the player chooses among, the
 * cold open and the middle fight as rows of one, and the boss after the bunk's row.
 */
export const MAP: MapRules = {
  kinds: {
    // A plain fight of the act, which pays ore beyond what is dug in it (core MapStopView `modules`; course/forge.ts `plainPay`).
    hollow: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    // The harder way (LN45 (3), LN46): an elite fight, which says what it pays before it is chosen (core MapStopView
    // `says`: its gold and its keepsake).
    vein: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 2 },
    // The bunk, a shelter on the way: a night there is spent one way (2026-12-22; mechanics/course/bunk.ts): asleep, which mends
    // health, or at the forge for a raise, or with a card on the fire. The run carries no food (A4: ask A4-bread, the owner's).
    bunk: { does: { does: "either", of: ["rest"], acts: "raise a card for no ore, or burn every copy of one" }, word: "Rest", weight: 1 },
    // An event (A4 r3, 2026-12-19; LN469, LN480): one drawn at random from the act's pool as the run comes to it
    // (content/events.ts), two or three choices, each with a price or a gamble. Keld's bench, which stood here and gave a
    // card for nothing, is one of the pool. The kind keeps its id and weight, so every seed's map and every save's stands.
    bench: { does: { does: "event", says: EVENT_SAYS }, word: "Event", weight: 1 },
    // A stall by the road that nobody stands at (2026-12-23, as asked: a place and not a person): a card for a card, and
    // what gold buys, a card taken out of the deck among it (LN28: gold had no use).
    door: { does: { does: "fence" }, word: "Stall", weight: 1 },
    // The spine's fights, each a row of one every path runs through: the act's cold open and its middle fight.
    // A4 (2026-12-18): each act has three cold opens, a run meets one (the run's own, `run.coldOpen`). 2026-12-23, as
    // asked: so with the middle, and what the player's last run met is dealt last (core run/map.ts `run.deal`).
    open: { does: { does: "fight", tier: "normal", cases: COLD_OPENS.flat() }, word: "Fight", weight: 0 },
    middle: { does: { does: "fight", tier: "normal", cases: MIDDLES.flat() }, word: "Fight", weight: 0 },
  },
  last: { word: "Boss" },
  rows: 6,
  // 2026-12-12, LN46, the owner: "You can just pick from one of the three." Every row the player chooses in holds three
  // stops, so each act's map is dug three tunnels wide.
  width: [3, 3],
  spacing: {
    through: { [ROW.call]: "open", [ROW.middle]: "middle", [ROW.late]: "bunk" },
    beforeLast: ["bunk"],
    from: { vein: 2, bunk: 2, bench: 1, door: 1 },
    notTwice: ["vein", "bunk", "bench", "door"],
  },
  // No fight comes right after one with the same foes, nor stands beside one. Not "foe": then Act 3, whose rooms nearly all
  // hold the King's miners, shows one of its rooms on every map, and four rooms of Act 2 come a third as often (2026-12-23).
  apart: true,
  // Each act's harder fights stand on its map at least once, and at most twice.
  counts: { vein: { least: 1, most: 2 } },
  // A4 (2026-12-18): a piece of an act's story stands no higher than its own row (act1/index.ts, act3/fights.ts): one
  // that names Marl below the middle fight, where he is met; the King's Gate on the row before the bunk.
  caseRows: CASE_ROWS,
  // ADDENDUM 10 item 7 (2026-12-19): a stop with one way on passed by itself, so leaving the Trader walked through a full
  // health bunk into the boss with no map shown, which reads as a skipped choice. No owner's word asked for that (the
  // ledger's B5.21-one-way-board and LN379: "One way on is fine. Look at the Slay the Spire maps"). The map is shown
  // before the boss, the boss its one stop. The cold open, the middle fight and the bunk are still gone to at once; the
  // bunk waits there on its own choice (2026-12-22), at full health too, so no bunk is passed unseen.
  // 2026-12-22: a raise at the forge on the map ends on the map ("The free raise on the map starts the next fight by
  // itself. It should end on the map."), its one way on waiting for the press.
  waits: ["last", "acted"],
};
