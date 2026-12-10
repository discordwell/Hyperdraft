// What each card the course fires grows with: the contract's `scales` member (docs/yard/harness/X4-contract.md, "What
// HJ added"; LN57), which the scaling measure (`pnpm discover:routes`) and the gate's `mechanic.scales` read. It states
// what a card reads, not how much. The T4 architect wrote the words and the signature (round 3, 2026-12-10); the unit
// "course" writes the body and wires it as `course.scales`.
//
// The words are the ones round 4 measured with (docs/yard/delve/mechanic/synthesis/r4/scales.ts, with DRIVE_READS set
// as r4/routes.sh sets it), so `pnpm discover:routes --game delve` on the module reads what section 13.13 printed. The
// measure groups routes by these words: change one only with the reading again.

import type { CardDef, Game } from "../../../../packages/core/src/index.ts";
import { cardData } from "./data.ts";

/** The counts a course card grows with, in the module's words (`course:`) or core's (`turns`). */
export const SCALES = {
  /** Drive Home: the things standing on the course as it fires (course/standing.ts `standingCount`). */
  standing: "course:things standing on the course",
  /** Burst the Vein: the ore dug this fight, the seam's and the loose (`hitPer` with the count `oreDug`). */
  oreDug: "course:ore dug this fight",
  /** Topple: the health of the drystone walls to its left, which it throws down (LN57: the measure's stand-in missed it). */
  walls: "course:health of the walls to its left",
  /** Every spike: its own number rises each Work with no top (core's word for a thing that grows each turn by itself). */
  turns: "turns",
} as const;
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
    if (op.op === "hitStanding") out.push(SCALES.standing);
    else if (op.op === "hitPer" && op.count === "oreDug") out.push(SCALES.oreDug);
    else if (op.op === "topple") out.push(SCALES.walls);
  }
  // A spike's own number, which its ops read as the count `own`, rises at every Work by itself.
  if (data.spike !== undefined && data.spike.grows > 0) out.push(SCALES.turns);
  return out;
}
