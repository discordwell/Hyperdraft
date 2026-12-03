// Small builders that keep content readable. Data only: each returns a plain
// object of a core content type. Unit: noir content (U6).

import type { Amount, CardFace, CaseStepDef, DamageOp, Effect, Goal, Keyword, Op, PatternDef, StatusId, StepGoals, Sym } from "@yard/core";
import { actionId, stepKey } from "@yard/core";

export const chosen = { sel: "chosen" } as const;
export const allEnemies = { sel: "allEnemies" } as const;

export function face(cost: number, effect: Effect, keywords: readonly Keyword[] = []): CardFace {
  return { cost, keywords, effect };
}

export function damage(amount: Amount, opts: { times?: number; target?: DamageOp["target"] } = {}): Op {
  return { op: "damage", amount, times: opts.times ?? 1, target: opts.target ?? chosen };
}

export function apply(status: StatusId, stacks: Amount, target: (Op & { op: "applyStatus" })["target"] = chosen): Op {
  return { op: "applyStatus", status, stacks, target };
}

export const block = (amount: Amount): Op => ({ op: "block", amount });
export const draw = (n: Amount): Op => ({ op: "draw", n });
export const scry = (n: Amount): Op => ({ op: "scry", n });
export const gainEnergy = (n: Amount): Op => ({ op: "gainEnergy", n });
export const drink = (n: 1 | 2 = 1): Op => ({ op: "drink", n });
export const fill = (n: Amount): Op => ({ op: "fill", n });
export const ifPaired = (then: Effect, otherwise: Effect = []): Op => ({ op: "if", cond: { cond: "paired" }, then, else: otherwise });

export function symbols(count: number, ...accepts: [Sym, ...Sym[]]): Goal {
  return { goal: "symbols", accepts, count };
}

export function step(key: string, name: string, goals: StepGoals, extra: Partial<Pick<CaseStepDef, "onFill" | "startProgress">> = {}): CaseStepDef {
  return { key: stepKey(key), name, goals, onFill: extra.onFill ?? [], startProgress: extra.startProgress ?? [] };
}

/** A pattern that does one action every turn. */
export function always(id: string, name: string, effect: Effect): PatternDef {
  const a = actionId(id);
  return { actions: [{ id: a, name, effect }], opener: [], then: { kind: "cycle", order: [a] }, swaps: [] };
}
