// What each card the course fires grows with: the contract's `scales` member (docs/yard/harness/X4-contract.md, "What
// HJ added"; LN57), which the scaling measure (`pnpm discover:routes`) and the gate's `mechanic.scales` read. It states
// what a card reads, not how much. Round 5 gave each road's scaler the kind it counts (synthesis 6.1, "What round 5
// changes in `course`"): the T4 architect wrote this file whole (round 4, 2026-12-10).
//
// The measure groups routes by these words: change one only with the reading again.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import type { Count } from "../types.ts";
import { cardData } from "./data.ts";
import { isPoolOp, poolScales } from "./ops/index.ts";
import { courseTuning } from "./tuning.ts";

/** The counts a course card grows with, in the module's words (`course:`) or core's (`turns`). */
export const SCALES = {
  /** Drive Home (round 5): the Cairns standing on the course as it fires (standing.ts `fedCount`). */
  cairn: "course:Cairns standing on the course",
  /** Ring Wall (round 5): the drystone walls standing on the course. */
  wall: "course:drystone walls standing on the course",
  /** Temper (round 5; A4 r2, LN456): the edges laid this Work that it counts (standing.ts `counted`). */
  edges: "course:edges laid this Work",
  /** Burst the Vein: the ore dug this fight, the seam's and the loose (`hitPer` with the count `oreDug`). */
  oreDug: "course:ore dug this fight",
  /** Topple: the health of the drystone walls to its left, which it throws down (LN57: the measure's stand-in missed it). */
  toppled: "course:health of the walls to its left",
  /** Struck Lode, and Temper since 2026-12-23: what they give rises each Work with no top (core's word for a thing that grows each turn by itself). */
  turns: "turns",
  // A3 r1 (the contract seat, 2026-12-12): the pool's counts (types.ts `Count`), each a word a family's `scales` names.
  /** Light the Room, Lamp in the Eyes, Bright as Day: the lights lit, on the course and beside it (S10; A4 r2, LN444: the one count of light). */
  light: "course:lights lit",
  /** Burst the Vein (LN167 R5): the ore dug this fight beyond the seam's own (2026-12-22: and each ore dug in its Work). */
  oreBeyond: "course:ore dug beyond the seam's own this fight",
  /** Deep Echo, Echo Stone: the times the dark has heard you this fight. */
  marks: "course:times the dark has heard you this fight",
  /** Behind the Ore: the ore left in the seam. */
  oreLeft: "course:ore left in the seam",
  /** Brace the Door: the foes standing. */
  foes: "course:foes standing",
  /** Crust of Bread: the health the foes' last turn took from Wren and her walls (2026-12-22). */
  lost: "course:health the foes' last turn took from you and your walls",
  /** Night Eyes: the foes in the dark. */
  dark: "course:foes in the dark",
  /** Every Weak Spot, Tinker's Box: the different statuses on the front foe. */
  statuses: "course:different statuses on the front foe",
  /** Bit of Everything: the kinds laid or standing this Work. */
  kinds: "course:kinds laid or standing this Work",
  /** Shatter, Crumbling Blows: the Cracks on the front foe; Crack It Open doubles every foe's. */
  cracksFront: "course:Cracks on the front foe",
  /** Clear the Rubble (2026-12-22): the cards left in the hand, those not laid this Work. */
  hand: "course:cards left in the hand",
  /** Drop Your Guard (A3 r2 fixer, the referee's F15; bold R8): the Guard Wren has as it fires, which it spends. */
  guard: "course:Guard Wren has",
} as const satisfies Record<Exclude<Count, "own"> | "toppled" | "turns" | "guard", string>;
export type ScaleWord = (typeof SCALES)[keyof typeof SCALES];

/**
 * What `card` grows with, read from its parsed course data (course/data.ts `cardData`): one word for each op that reads
 * a count, and `turns` for a spike that grows; an empty list for a card that grows with nothing, and for a card with no
 * course data. It never throws (the gate fails a statement that throws).
 */
export function courseScales(game: Game, card: CardDef): readonly ScaleWord[] {
  const data = cardData(game, card.id);
  if (data === null) return [];
  const out: ScaleWord[] = [];
  for (const op of data.ops) {
    if (op.op === "hitStanding" || op.op === "foldMend") out.push(SCALES[op.count]);
    else if (op.op === "edgeTier") out.push(courseTuning(game).temperShape === "same" ? SCALES.turns : SCALES.edges);
    else if (op.op === "hitPer" && op.count !== "own") out.push(SCALES[op.count]);
    else if (op.op === "topple") out.push(SCALES.toppled);
    // A3 r1: a pool op's counts are its family's to name (ops/index.ts).
    else if (isPoolOp(op)) out.push(...poolScales(op));
  }
  // A3 r1 S16: a wall whose health is a count's as it is built (Dirt Heap: the ore dug this fight).
  const per = data.wall?.healthPer;
  if (per !== undefined && per.count !== "own") out.push(SCALES[per.count]);
  // A spike that grows: its own number, which its ops read as the count `own`, rises at every Work by itself.
  if (data.spike !== undefined && data.spike.grows > 0) out.push(SCALES.turns);
  return out;
}
