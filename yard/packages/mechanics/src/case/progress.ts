// Case progress: building it and reading it (rules 30-37, 41, 44-45, 60, 141-142).
// Unit: case track (U3).

import type { CaseDef, Game, Goal, RunState, StepDef, CaseProgress, StepState, EncSim, StepRef, EnemyUid } from "@yard/core";
import { notImplemented } from "@yard/core";

/** Rule 141 start progress per set flag (capped at the step's size), the optional step, the rival meter. */
export function initCase(game: Game, def: CaseDef, run: RunState): CaseProgress {
  return notImplemented("initCase");
}

/** Rule 31: the leftmost unfilled step, or null when all are filled. */
export function currentStep(progress: CaseProgress): StepState | null {
  return notImplemented("currentStep");
}

/** The symbol goal's count, or null if the step has none. */
export function symbolSize(def: StepDef): number | null {
  return notImplemented("symbolSize");
}

/** Whether a Defeat goal is true now (rule 35): no enemy of that type, or none at all, on the board. */
export function defeatDone(es: EncSim, goal: Goal): boolean {
  return notImplemented("defeatDone");
}

/**
 * Rules 44-45, 142: replaces an unfilled step's def, keeping its key and its
 * progress up to the new step's size; a filled step is left alone. `own`
 * resolves through the acting enemy's ownStep. Emits `rewritten`.
 */
export function rewriteStep(es: EncSim, ref: StepRef, to: StepDef, actor: EnemyUid | null): void {
  notImplemented("rewriteStep");
}
