// Per-encounter numbers that depend on difficulty and souring (rules 131,
// 133-137, 148). Unit: run layer (U5).

import type { CaseId } from "../ids.ts";
import type { CaseDef, CaseTier, EnemyDef, LeadDef } from "../content.ts";
import type { Game } from "../rules.ts";
import type { RunState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/**
 * The case as played: Heat 1 earlier on Hard (134) and when soured (148); the
 * largest symbol step +1 on Hard in Acts 2 and 3 (136) and when soured (148).
 * "Largest" ties go to the earliest step.
 */
export function effectiveCase(game: Game, run: RunState, caseId: CaseId, soured: boolean): CaseDef {
  return notImplemented("effectiveCase");
}

/** Rule 137: elites and bosses +10% HP on Hard, rounded up. */
export function enemyMaxHp(game: Game, run: RunState, tier: CaseTier, enemy: EnemyDef): number {
  return notImplemented("enemyMaxHp");
}

/** Rule 131. */
export function leadLifespan(game: Game, run: RunState, lead: LeadDef): number {
  return notImplemented("leadLifespan");
}

/** Rules 96 and 133: HP healed after closing a case. */
export function healAfterCase(game: Game, run: RunState): number {
  return notImplemented("healAfterCase");
}

/** Rules 101 and 133: HP healed after an Act 1 or Act 2 boss (a share of missing HP, rounded down). */
export function healAfterBoss(game: Game, run: RunState): number {
  return notImplemented("healAfterBoss");
}
