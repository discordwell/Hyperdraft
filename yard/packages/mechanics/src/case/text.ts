// Step text (rule 32's wording). Unit: case track (U3).

import type { Game, Goal, StepDef } from "@yard/core";
import { SYMBOLS, enemyDef, midSentence, onHimself, orList } from "@yard/core";

/** "2 of lens or book", "Defeat Big Sal". Symbols in rule 1's order. */
export function describeGoal(game: Game, goal: Goal): string {
  switch (goal.goal) {
    case "symbols":
      return `${goal.count}${goal.hardCount === undefined ? "" : ` (${goal.hardCount} on Hard)`} of ${goal.accepts.length === SYMBOLS.length ? "any symbol" : orList(SYMBOLS.filter((s) => goal.accepts.includes(s)))}`;
    case "deed":
      return goal.says;
    case "defeat":
      return `Defeat ${midSentence(typeof goal.enemy === "object" ? goal.enemy.cast : enemyDef(game.content, goal.enemy).name)}`;
  }
}

/**
 * Goals joined with ", or " as the bible writes "Defeat the Ragpicker, or 3 of lips or book". A man's own step while any
 * symbol goes on him (lays.ts) says what each is worth, and with `placed` how many lie there and how many are missing.
 */
export function describeStep(game: Game, def: StepDef, placed?: number): string {
  const on = onHimself(def);
  if (on !== null) return `${describeGoal(game, def.goals[0])}, or any symbol, each worth ${on.worth} of his health${placed === undefined ? "" : `: ${placed} here, ${Math.max(0, on.count - placed)} to go`}`;
  return def.goals.map((g) => describeGoal(game, g)).join(", or ");
}
