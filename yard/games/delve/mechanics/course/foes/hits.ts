// What a foe's move takes off her as the search's leaf reads it, before anything she has standing: the course prices its
// foes' hits by it (value.ts `meanHit`), and the noise the first blow of one it wakes (noise/index.ts `arrivalCost`).

import type { ActionDef, Difficulty } from "../../../../../packages/core/src/index.ts";

/** The blocks a Lake Eel's Shock is read at where no row says (2026-12-22): most of the caves' five, with a gap left. */
const LIKELY_STRETCH = 3;

/** The hits of one move (each attack's amount times its hits), on Hard at Hard's sizes; `rise` is what each hit has besides. */
export function moveHit(a: ActionDef, difficulty: Difficulty, rise = 0): number {
  let sum = 0;
  for (const op of (difficulty === "hard" ? a.hardEffect : undefined) ?? a.effect)
    if (op.op === "attack" && typeof op.amount === "number") sum += (op.amount * (op.flags?.includes("stretch") === true ? LIKELY_STRETCH : 1) + rise) * (typeof op.times === "number" ? op.times : 1);
  return sum;
}
