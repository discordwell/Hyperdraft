// Per-encounter numbers that depend on difficulty and souring (rules 131,
// 133-137, 148). Unit: run layer (U5).

import type { CaseId } from "../ids.ts";
import type { CaseDef, CaseStepDef, EnemyDef, LeadDef, StepGoals, SymbolsGoal } from "../content.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { caseDef } from "../engine/lookup.ts";
import { mulBps, mulBpsCeil } from "../math.ts";
import { adjusted, economyValue } from "./economy.ts";

/** The symbol way of a step, if it has one (rule 37 allows at most one). */
export function symbolsWay(goals: StepGoals): SymbolsGoal | null {
  for (const g of goals) if (g.goal === "symbols") return g;
  return null;
}

/** The index of the step whose symbol way asks for the most symbols, the earliest on a tie; -1 if none. */
export function largestSymbolStep(steps: readonly CaseStepDef[]): number {
  let best = -1;
  let bestCount = 0;
  steps.forEach((step, i) => {
    const way = symbolsWay(step.goals);
    if (way !== null && way.count > bestCount) {
      best = i;
      bestCount = way.count;
    }
  });
  return best;
}

function withExtraSymbols(step: CaseStepDef, extra: number): CaseStepDef {
  const goals = step.goals.map((g) => (g.goal === "symbols" ? { ...g, count: g.count + extra } : g)) as unknown as StepGoals;
  return { ...step, goals };
}

/**
 * The case as played: Heat moved by tuning.heatTurnOffset (Fork 6), then 1
 * earlier on Hard (134) and when soured (148); the largest symbol step +1 on
 * Hard in Acts 2 and 3 (136) and when soured (148). "Largest" ties go to the
 * earliest step. The changes add up, and Heat never comes before turn 1.
 */
export function effectiveCase(game: Game, run: RunState, caseId: CaseId, soured: boolean): CaseDef {
  const def = caseDef(game.content, caseId);
  const hard = game.content.economy.hard;
  const isHard = run.difficulty === "hard";
  const heatEarlier = (isHard ? hard.heatTurn : 0) + (soured ? 1 : 0) - game.content.tuning.heatTurnOffset;
  const extra = (isHard && run.act >= 2 ? hard.largestStepExtra : 0) + (soured ? 1 : 0);
  if (heatEarlier === 0 && extra === 0) return def;
  const largest = extra === 0 ? -1 : largestSymbolStep(def.steps);
  const [first, ...rest] = def.steps.map((step, i) => (i === largest ? withExtraSymbols(step, extra) : step));
  return { ...def, heatTurn: Math.max(1, def.heatTurn - heatEarlier), steps: [first!, ...rest] };
}

/** Rule 137: elites and bosses +10% HP on Hard, rounded up. The enemy's own role decides, so a Goon in an elite's case keeps its HP. */
export function enemyMaxHp(game: Game, run: RunState, enemy: EnemyDef): number {
  if (run.difficulty === "hard" && (enemy.role === "elite" || enemy.role === "boss")) return mulBpsCeil(enemy.hp, game.content.economy.hard.eliteBossHp);
  return enemy.hp;
}

/** Rule 131, after the owned relics' leadLifespan changes (V32), which come before Hard's -1. */
export function leadLifespan(game: Game, run: RunState, lead: LeadDef): number {
  return leadDays(game, run, lead.lifespan);
}

/** Any lifespan as a lead is open, such as a soured lead's 2 (rule 118): the relics' changes (V32), then Hard's -1 (rule 131). */
export function leadDays(game: Game, run: RunState, days: number): number {
  return daysOpen(game, run, adjusted(game, run, "leadLifespan", days));
}

/** Rule 131 on any number of days. */
export function daysOpen(game: Game, run: RunState, days: number): number {
  return run.difficulty === "hard" ? Math.max(1, days - game.content.economy.hard.leadLifespan) : days;
}

/** Rules 96 and 133: HP healed after closing a case, after relics (V32). */
export function healAfterCase(game: Game, run: RunState): number {
  return economyValue(game, run, "healAfterCase");
}

/** Rules 101 and 133: HP healed after an Act 1 or Act 2 boss (a share of missing HP, rounded down). */
export function healAfterBoss(game: Game, run: RunState): number {
  return mulBps(run.maxHp - run.hp, game.content.economy.bossHealMissing[run.difficulty]);
}
