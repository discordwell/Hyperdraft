// Case progress: building it and reading it (rules 30-37, 41, 44-45, 60, 141-142).
// Unit: case track (U3).

import type { CaseDef, Game, Goal, RunState, StepDef, CaseProgress, StepState, EncSim, StepRef, EnemyUid, StepKey } from "@yard/core";
import { enemyByUid } from "@yard/core";
import { symbolGoalOf } from "./place.ts";
import { settle } from "./steps.ts";

/** Rule 141 start progress per set flag (capped at the step's size), the optional step, the rival meter. */
export function initCase(_game: Game, def: CaseDef, run: RunState): CaseProgress {
  const steps: StepState[] = def.steps.map((s) => {
    const stepDef: StepDef = { name: s.name, goals: s.goals, onFill: s.onFill, startProgress: s.startProgress };
    let start = 0;
    for (const sp of s.startProgress) if (run.flags.includes(sp.flag)) start += sp.amount;
    const survive = surviveTurns(stepDef);
    const size = symbolSize(stepDef);
    // Rule 141: progress means symbols on a symbol step, or enemy turns on a Survive step.
    const placed = size === null ? 0 : Math.min(start, size);
    const survived = size === null && survive !== null ? Math.min(start, survive) : 0;
    return { key: s.key, def: stepDef, placed, survived, filled: false };
  });
  return {
    steps,
    optional: def.optional === null ? null : { def: def.optional, placed: 0, filled: false },
    meter: def.rival === null ? null : { size: def.rival.meter, filled: 0, done: false },
  };
}

/** Rule 31: the leftmost unfilled step, or null when all are filled. */
export function currentStep(progress: CaseProgress): StepState | null {
  return progress.steps.find((s) => !s.filled) ?? null;
}

/** The symbol goal's count, or null if the step has none. */
export function symbolSize(def: StepDef): number | null {
  return symbolGoalOf(def)?.count ?? null;
}

/** The Survive goal's turns, or null if the step has none. */
export function surviveTurns(def: StepDef): number | null {
  for (const goal of def.goals) if (goal.goal === "survive") return goal.turns;
  return null;
}

/** Whether a Defeat goal is true now (rule 35): no enemy of that type, or none at all, on the board. */
export function defeatDone(es: EncSim, goal: Goal): boolean {
  if (goal.goal !== "defeat") return false;
  if (goal.enemy === "all") return es.enc.enemies.length === 0;
  return !es.enc.enemies.some((e) => e.enemy === goal.enemy);
}

/** Rule 37: a step is complete when any of its ways is (symbols placed, Defeat true, or turns survived). */
export function stepComplete(es: EncSim, s: StepState): boolean {
  return s.def.goals.some((goal) => {
    switch (goal.goal) {
      case "symbols":
        return s.placed >= goal.count;
      case "defeat":
        return defeatDone(es, goal);
      case "survive":
        return s.survived >= goal.turns;
    }
  });
}

/** Unfilled steps with a Defeat way that is already true: they fill at once when they become current (rule 35). */
export function defeatDoneKeys(es: EncSim): StepKey[] {
  return es.enc.progress.steps.filter((s) => !s.filled && s.def.goals.some((g) => defeatDone(es, g))).map((s) => s.key);
}

/**
 * Rules 44-45, 142: replaces an unfilled step's def, keeping its key and its
 * progress up to the new step's size; a filled step is left alone. `own`
 * resolves through the acting enemy's ownStep. Emits `rewritten`.
 */
export function rewriteStep(es: EncSim, ref: StepRef, to: StepDef, actor: EnemyUid | null): void {
  const key = resolveStepRef(es, ref, actor);
  if (key === null) return;
  const s = es.enc.progress.steps.find((x) => x.key === key);
  // Rule 45: a Rewrite aimed at a filled step does nothing.
  if (s === undefined || s.filled) return;
  s.def = to;
  s.placed = Math.min(s.placed, symbolSize(to) ?? 0);
  es.log.emit({ e: "rewritten", step: s.key, to, placed: s.placed });
  // A rewritten current step that is already complete fills now (rules 35, 40).
  settle(es);
}

/** Rule 142: "its case's step" is the step the case names for the acting enemy. Null when there is none. */
function resolveStepRef(es: EncSim, ref: StepRef, actor: EnemyUid | null): StepKey | null {
  if (ref.step === "key") return ref.key;
  if (actor === null) return null;
  return enemyByUid(es, actor)?.ownStep ?? null;
}
