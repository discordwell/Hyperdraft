// Placing symbols (rules 27, 28, 31, 33, 35, 38, 42). Unit: case track (U3).
//
// Rule 27 is implemented by search, not by a greedy pass: every way to fill
// the current step from the pool is tried, each followed by the best way to
// go on, and the plan that finishes the most steps, then leaves the most
// progress on the step that ends up current, wins. A spend holds about ten
// symbols and a case about five steps, so the search is small. The pool is a
// multiset, so the order of the cards never matters.

import type { CaseProgress, OptionalState, StepDef, StepKey, StepState, Sym, SymbolsGoal } from "@yard/core";
import { SYMBOLS } from "@yard/core";

/** What a spend puts on the case: real symbols (wilds from cards already removed) and wilds. */
export type Pool = { readonly symbols: readonly Sym[]; readonly wilds: number };

/** Where symbols go: the optional step first if chosen, then steps left to right. */
export type Allocation = {
  readonly optional: number;
  readonly steps: readonly { readonly key: StepKey; readonly n: number }[];
  /** Rule 28: symbols the case cannot use this turn. */
  readonly lost: number;
};

/** The symbols one placement uses. */
export type Take = { readonly symbols: readonly Sym[]; readonly wilds: number };

/** An Allocation that also says which symbols go where, so a caller can apply one step and re-plan with the exact rest. */
export type PlacementPlan = {
  readonly optional: Take;
  /** Only steps that take at least one symbol. A step that fills at once (rule 35) passes the symbols on without an entry. */
  readonly steps: readonly { readonly key: StepKey; readonly take: Take }[];
  readonly lost: number;
};

/**
 * Rule 27, as a pure function: the allocation that fills the most steps, then
 * leaves the most progress on the step that ends up current. Order of cards
 * never matters. Only the current step takes progress (31); a filled step
 * passes the rest on (33), and a following non-symbol step stops them unless
 * it would fill at once (a Defeat already true, `defeatDoneKeys` lists those;
 * or a Survive goal whose turns are already met).
 * With `optionalFirst`, the optional step takes what it can first (42).
 */
export function planPlacement(progress: CaseProgress, pool: Pool, optionalFirst: boolean, defeatDoneKeys: readonly StepKey[]): Allocation {
  const plan = planPlacementDetail(progress, pool, optionalFirst, defeatDoneKeys);
  return {
    optional: takeSize(plan.optional),
    steps: plan.steps.map((s) => ({ key: s.key, n: takeSize(s.take) })),
    lost: plan.lost,
  };
}

/** planPlacement with the symbols of each placement. Ties go to the plan that uses fewer wilds earliest, so wilds stay for a re-plan. */
export function planPlacementDetail(progress: CaseProgress, pool: Pool, optionalFirst: boolean, defeatDoneKeys: readonly StepKey[]): PlacementPlan {
  const bag = bagOf(pool);
  const total = bagSize(bag);
  const start = progress.steps.findIndex((s) => !s.filled);
  const done = new Set(defeatDoneKeys);
  const optional = optionalFirst ? openOptional(progress.optional) : null;

  // Rule 42: the optional step takes as many as it can; which ones it takes is chosen for the case's sake.
  const optionalTakes = optional === null ? [EMPTY_TAKE] : takesOf(bag, optional.goal, optional.left);
  let best: { optional: Take; walk: Walk } | null = null;
  for (const ot of optionalTakes) {
    const rest = minus(bag, ot);
    const walk = start === -1 ? NO_WALK : walkFrom(progress.steps, start, rest, done);
    if (best === null || better(walk, best.walk)) best = { optional: ot, walk };
  }
  const chosen = best ?? { optional: EMPTY_TAKE, walk: NO_WALK };
  const placed = takeSize(chosen.optional) + chosen.walk.steps.reduce((n, s) => n + takeSize(s.take), 0);
  return { optional: chosen.optional, steps: chosen.walk.steps, lost: total - placed };
}

/** The symbol goal of a step, or null (rule 37: at most one way takes symbols). */
export function symbolGoalOf(def: StepDef): SymbolsGoal | null {
  for (const goal of def.goals) if (goal.goal === "symbols") return goal;
  return null;
}

export function takeSize(t: Take): number {
  return t.symbols.length + t.wilds;
}

// ---------------------------------------------------------------------------

/** Counts per symbol in rule 1 order, plus wilds. */
type Bag = { readonly counts: readonly number[]; readonly wilds: number };
type Walk = { readonly filled: number; readonly progress: number; readonly steps: readonly { readonly key: StepKey; readonly take: Take }[] };

const EMPTY_TAKE: Take = { symbols: [], wilds: 0 };
const NO_WALK: Walk = { filled: 0, progress: 0, steps: [] };

function bagOf(pool: Pool): Bag {
  const counts = SYMBOLS.map((s) => pool.symbols.filter((x) => x === s).length);
  return { counts, wilds: pool.wilds };
}

function bagSize(b: Bag): number {
  return b.counts.reduce((a, n) => a + n, 0) + b.wilds;
}

function minus(b: Bag, t: Take): Bag {
  const counts = b.counts.map((n, i) => n - t.symbols.filter((s) => s === SYMBOLS[i]).length);
  return { counts, wilds: b.wilds - t.wilds };
}

/** Rule 27's order: more steps finished, then more progress on the step left current. */
function better(a: Walk, b: Walk): boolean {
  return a.filled > b.filled || (a.filled === b.filled && a.progress > b.progress);
}

function openOptional(o: OptionalState | null): { goal: SymbolsGoal; left: number } | null {
  if (o === null || o.filled) return null;
  return { goal: o.def.goal, left: Math.max(0, o.def.goal.count - o.placed) };
}

/** The best way to go on from step i (rules 31, 33, 35). */
function walkFrom(steps: readonly StepState[], i: number, bag: Bag, done: ReadonlySet<StepKey>): Walk {
  const s = steps[i];
  if (s === undefined) return NO_WALK;
  const goal = symbolGoalOf(s.def);
  const left = goal === null ? 0 : goal.count - s.placed;
  // Fills at once when it becomes current (rule 37): a Defeat already true (rule 35), a symbol goal already complete, or a Survive goal already met (rule 141).
  const survived = s.def.goals.some((g) => g.goal === "survive" && s.survived >= g.turns);
  if (done.has(s.key) || (goal !== null && left <= 0) || survived) {
    const r = walkFrom(steps, i + 1, bag, done);
    return { filled: r.filled + 1, progress: r.progress, steps: r.steps };
  }
  // Rule 33: a step that takes no symbols and does not fill at once stops them.
  if (goal === null) return NO_WALK;
  let best: Walk | null = null;
  for (const t of takesOf(bag, goal, left)) {
    const n = takeSize(t);
    let walk: Walk;
    if (n < left) {
      walk = { filled: 0, progress: s.placed + n, steps: n === 0 ? [] : [{ key: s.key, take: t }] };
    } else {
      const r = walkFrom(steps, i + 1, minus(bag, t), done);
      walk = { filled: r.filled + 1, progress: r.progress, steps: [{ key: s.key, take: t }, ...r.steps] };
    }
    if (best === null || better(walk, best)) best = walk;
  }
  return best ?? NO_WALK;
}

/**
 * The ways to put symbols on a goal that still needs `left`. If the bag can
 * cover it, every way to take exactly `left` (fewest wilds first, then the
 * earliest symbols of rule 1's order); otherwise the one way that takes
 * everything it accepts, since more progress is always better.
 */
function takesOf(bag: Bag, goal: SymbolsGoal, left: number): Take[] {
  const accepted = SYMBOLS.map((s, i) => (goal.accepts.includes(s) ? (bag.counts[i] ?? 0) : 0));
  const real = accepted.reduce((a, n) => a + n, 0);
  if (real + bag.wilds < left) {
    return [{ symbols: expand(accepted), wilds: bag.wilds }];
  }
  const out: Take[] = [];
  for (let w = Math.max(0, left - real); w <= Math.min(bag.wilds, left); w++) {
    for (const counts of compositions(accepted, 0, left - w)) out.push({ symbols: expand(counts), wilds: w });
  }
  return out;
}

/** Every vector `c` with 0 <= c[j] <= limit[j] for j >= from, summing to `sum`; earliest symbols taken greedily first. */
function compositions(limit: readonly number[], from: number, sum: number): number[][] {
  if (from === limit.length) return sum === 0 ? [limit.map(() => 0)] : [];
  const out: number[][] = [];
  const cap = Math.min(limit[from] ?? 0, sum);
  for (let k = cap; k >= 0; k--) {
    for (const rest of compositions(limit, from + 1, sum - k)) {
      rest[from] = k;
      out.push(rest);
    }
  }
  return out;
}

function expand(counts: readonly number[]): Sym[] {
  const out: Sym[] = [];
  SYMBOLS.forEach((s, i) => {
    for (let k = 0; k < (counts[i] ?? 0); k++) out.push(s);
  });
  return out;
}
