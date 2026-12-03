// Step text (rule 32's wording). Unit: case track (U3).

import type { Game, Goal, StepDef } from "@yard/core";
import { SYMBOLS, enemyDef, midSentence, orList, plural } from "@yard/core";

/** "2 of lens or book", "Defeat Big Sal", "Defeat all enemies", "Survive 2 enemy turns". Symbols in rule 1's order. */
export function describeGoal(game: Game, goal: Goal): string {
  switch (goal.goal) {
    case "symbols":
      return `${goal.count} of ${orList(SYMBOLS.filter((s) => goal.accepts.includes(s)))}`;
    case "defeat":
      if (goal.enemy === "all") return "Defeat all enemies";
      return `Defeat ${midSentence(typeof goal.enemy === "object" ? goal.enemy.cast : enemyDef(game.content, goal.enemy).name)}`;
    case "survive":
      return `Survive ${plural(goal.turns, "enemy turn", "enemy turns")}`;
  }
}

/** Goals joined with ", or " as the bible writes "Defeat all enemies, or 5 of boot or lips". */
export function describeStep(game: Game, def: StepDef): string {
  return def.goals.map((g) => describeGoal(game, g)).join(", or ");
}
