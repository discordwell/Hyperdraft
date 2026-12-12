// Delve's run on its map (A1, the unit run): docs/yard/delve/mechanic/synthesis.md 12.1's `MapRules`, with the story's
// spine scenes by row (story synthesis 6.1 and 7). The worked examples are yard/games/stub-map/content/index.ts and
// yard/games/beast/content/map.ts.
//
// 2026-12-10, LN46, the owner: "Show that the side walls are all blocked off and make it visually obvious, kind of,
// what you're doing." Each act is a layer dug down from the house: a row is a band of depth, a stop a cell beside the
// tunnels, and the boss waits at the bottom. LN28 (the maintainer): the run layer is the story's own, with the house
// reached as a stop. Every kind is shown by its word from the act's start; nothing is hidden on purpose.
//
// Rows count from 0, as the core counts. Row 0 is the act's cold open alone, so the run's first fight stays the first
// minute's fight (T5's measures read it). Row 3 is the act's middle fight alone, where the middle band's scene plays on
// every path (12.1). Row 5, the row before the boss, is the bunk alone (12.1), which every path runs through: a row of
// two or three bunks offered a choice of the same (A1 r1 verifier finding 3; WORDS.md rule 8). The boss stands after it.

import type { ActNo, MapRules, RowScene } from "../../../packages/core/src/index.ts";
import type { Line as StoryLine } from "../../../packages/lint/src/story/types.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { Place } from "../mechanics/types.ts";
import { MIDPOINT, fightId, fightsOf } from "./fights.ts";
import { afterTheFight, allOf, beforeTheFight, panelsOf, sceneOf } from "./told.ts";

// ---- the scenes by row -----------------------------------------------------------------------------------------------

/** The rows of the spine (story 6.1): the act's call at its top, the middle fight, the row after it, the bunk's row. */
const ROW = { call: 0, middle: 3, afterMiddle: 4, late: 5 } as const;

const scene = (id: string, act: ActNo, row: number, lines: readonly StoryLine[], picture = id): RowScene => ({ id, act, row, panels: panelsOf(picture, lines) });

/**
 * Played as the run comes to its row, whatever stop it then takes (core `MapRules.scenes`). Act 1's call is the intro's
 * last picture (client/intro.ts), so its top row has no scene. A midpoint is a fight in the story: its opening plays as
 * the run comes to the middle fight, and what is said after it as the run comes to the next row. The late scene plays
 * as the run comes to the bunk's row, before the boss.
 */
export const SCENES: readonly RowScene[] = [
  scene("a2.call", 2, ROW.call, allOf(sceneOf("a2.call"))),
  scene("a3.call", 3, ROW.call, allOf(sceneOf("a3.call"))),
  ...([1, 2, 3] as const).flatMap((act) => {
    const mid = sceneOf(`a${act}.mid`);
    const late = sceneOf(`a${act}.late`);
    return [
      scene(mid.key, act, ROW.middle, beforeTheFight(mid)),
      scene(`${mid.key}.after`, act, ROW.afterMiddle, afterTheFight(mid), mid.key),
      scene(late.key, act, ROW.late, allOf(late)),
    ];
  }),
];

// ---- the plan --------------------------------------------------------------------------------------------------------

const PLACES: readonly Place[] = ["fell", "salt", "hall"];

/** Each act's cold open: its place's first fight. */
export const COLD_OPENS: readonly number[] = PLACES.map((p) => fightsOf(p)[0]!.n);

/** Each act's middle fight (fights.ts `MIDPOINT`). */
export const MIDDLES: readonly number[] = PLACES.map((p) => MIDPOINT[p]);

/**
 * Keld's bench: the three things she makes from stone (12.1; story 6.2). A3 r1 (the synthesis 6 and its decision 10): a
 * Cairn, a Drystone Wall or a Lampstone, the three standing kinds a road counts. The wall and the Lampstone are starter
 * kinds, which no reward offers (LN77), so the bench is where a deck finds a second of either; Hone is a reward's now.
 */
export const BENCH: readonly KindKey[] = ["cairn", "wall", "lamp"];

/**
 * The plan of every act (12.1), as the core's `makeMap` makes it on every seed: five kinds the player chooses among, the
 * cold open and the middle fight as rows of one, and the boss after the bunk's row.
 */
export const MAP: MapRules = {
  kinds: {
    // A plain fight of the act.
    hollow: { does: { does: "fight", tier: "normal" }, word: "Fight", weight: 5 },
    // The harder way (LN45 (3), LN46): an elite fight, which says what it pays before it is chosen (core MapStopView
    // `says` and `modules`: the chassis's pay and the ore the course pays a harder fight).
    vein: { does: { does: "fight", tier: "elite" }, word: "Hard fight", weight: 2 },
    // Up to the house. The bunk: a rest, which mends health (bread waits on the house's larder, A4).
    bunk: { does: { does: "rest" }, word: "Rest", weight: 1 },
    // Keld's bench: one card made from stone, the player's choice, or none (12.1; core prize `cards`).
    bench: { does: { does: "prize", cards: BENCH.map(kindId) }, word: "Bench", weight: 1 },
    // Tansy at the door: trade, and a card removed, which is what gold buys (LN28: gold had no use).
    door: { does: { does: "fence" }, word: "Trader", weight: 1 },
    // The spine's fights, each a row of one every path runs through: the act's cold open and its middle fight.
    open: { does: { does: "fight", tier: "normal", cases: COLD_OPENS.map(fightId) }, word: "Fight", weight: 0 },
    middle: { does: { does: "fight", tier: "normal", cases: MIDDLES.map(fightId) }, word: "Fight", weight: 0 },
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
  scenes: SCENES,
  // Each act's one harder fight stands on its map at least once, and at most twice.
  counts: { vein: { least: 1, most: 2 } },
};
