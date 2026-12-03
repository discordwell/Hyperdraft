// Step text (rule 32's wording). Unit: case track (U3).

import type { Game, Goal, StepDef } from "@yard/core";
import { notImplemented } from "@yard/core";

/** "2 of lens or book", "Defeat Big Sal", "Defeat all enemies", "Survive 2 enemy turns". */
export function describeGoal(game: Game, goal: Goal): string {
  return notImplemented("describeGoal");
}

/** Goals joined with ", or " as the bible writes "Defeat all enemies, or 5 of boot or lips". */
export function describeStep(game: Game, def: StepDef): string {
  return notImplemented("describeStep");
}
