// Case progress: building it and reading it (rules 30-37, 41, 44-45, 60, 141-142, 183).
// Unit: case track (U3).

import type { CaseDef, CaseStepDef, Game, Goal, RunState, StepDef, StepGrowth, CaseProgress, StepState, EncSim, StepRef, EnemyUid, StepKey } from "@yard/core";
import { beatenHere, enemyByUid, lifeLeft, lying, progressSteps, rewrittenTo, stepAt, stepSize, stepStart } from "@yard/core";
import { settle } from "./steps.ts";
import { hers } from "./hers-try.ts";

/**
 * The case's beats (rule 183), each step with rules 141 and 193's start (core run/kit.ts stepStart: per set flag, a
 * group's flags up to its cap, a piece the kit holds; capped at the step's size); the optional step; the rival meter.
 */
export function initCase(_game: Game, def: CaseDef, run: RunState): CaseProgress {
  let paper = hers("paper")?.[0] ?? 0; // TRIAL think:hers
  const stepState = (s: CaseStepDef): StepState => {
    const stepDef: StepDef = { name: s.name, goals: s.goals, onFill: s.onFill, startProgress: s.startProgress, ...(s.payroll === undefined ? {} : { payroll: s.payroll }), ...(s.life === undefined ? {} : { life: s.life }) };
    // Rule 141: symbols on a symbol step; a step with no symbol way starts with none.
    const { placed, startedBy } = stepStart(s, run, stepSize(stepDef) ?? 0);
    const more = Math.min(paper, Math.max(0, (stepSize(stepDef) ?? 0) - placed - 1)); // one short at the most: a room is never closed for you
    paper -= more;
    return { key: s.key, def: stepDef, placed: placed + more, filled: false, ...(startedBy.length === 0 ? {} : { startedBy }) };
  };
  return {
    beats: def.beats.map((b) => ({ steps: b.steps.map(stepState), ...(b.any === true ? { any: true as const } : {}), ...(b.nextTurn === true ? { nextTurn: true as const } : {}) })),
    optional: def.optional === null ? null : { def: def.optional, placed: 0, filled: false },
    meter: def.rival === null ? null : { size: def.rival.meter, filled: 0, done: false },
    held: { symbols: [], wilds: 0 },
  };
}

/**
 * Whether a Defeat goal is true now (rule 35): the one enemy it names, by type
 * (which appears once in its case, so it is that enemy) or by cast name, has
 * been defeated, before or after its beat opened.
 */
export function defeatDone(es: EncSim, goal: Goal): boolean {
  if (goal.goal !== "defeat") return false;
  return beatenHere(es, goal.enemy);
}

/** Rule 37: a step is filled when either of its ways is (symbols placed, or Defeat true, or its deed done). */
export const stepDone = (es: EncSim, s: StepState): boolean =>
  s.def.goals.some((goal) => (goal.goal === "symbols" ? s.placed >= goal.count : goal.goal === "deed" ? (s.deeds?.times ?? 0) >= goal.count : defeatDone(es, goal)));

/** Whether a step asks nothing more: it is filled, or it was somebody's life and it is lost (core engine/lives.ts). */
export const stepComplete = (es: EncSim, s: StepState): boolean => stepDone(es, s) || lifeLeft(es, s) === 0;

/** Unfilled steps with a Defeat way that is already true: they fill at once when their beat is open (rule 35). */
export function defeatDoneKeys(es: EncSim): StepKey[] {
  const out: StepKey[] = [];
  // No Defeat way is true before an enemy is defeated, the common case at the end of a searched turn.
  if (es.enc.defeated.length === 0 && lying(es).length === 0) return out;
  for (const s of progressSteps(es.enc.progress)) if (!s.filled && s.def.goals.some((g) => defeatDone(es, g))) out.push(s.key);
  return out;
}

/**
 * Rules 44-45, 142: replaces an unfilled step's def, keeping its key and its
 * progress up to the new step's size, less what a growth takes off it; a
 * filled step is left alone. Emits `unplaced` and `rewritten`.
 */
export function rewriteStep(es: EncSim, ref: StepRef, rewrite: StepDef | StepGrowth, actor: EnemyUid | null): void {
  const key = stepAt(es.enc, ref, actor);
  if (key === null) return;
  const s = progressSteps(es.enc.progress).find((x) => x.key === key);
  // Rule 45: a Rewrite aimed at a filled step does nothing.
  if (s === undefined || s.filled) return;
  const to = rewrittenTo(es, key, rewrite, actor);
  if (to === null) return;
  const back = "grow" in rewrite ? Math.min(rewrite.back ?? 0, s.placed) : 0;
  if (back > 0) {
    s.placed -= back;
    es.log.emit({ e: "unplaced", step: s.key, n: back, after: s.placed });
  }
  // Symbols taken off it leave the step itself as it was.
  if ("grow" in rewrite && rewrite.grow === 0 && rewrite.turned === undefined && rewrite.orDefeat === undefined) return;
  s.def = to;
  s.placed = Math.min(s.placed, stepSize(to) ?? 0);
  es.log.emit({ e: "rewritten", step: s.key, to, placed: s.placed });
  // A rewritten step of the open beat that is already complete fills now (rules 35, 40).
  settle(es);
}
