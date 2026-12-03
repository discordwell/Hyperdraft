// Rules 26-28, 31, 33, 42: Hunch and placement. Unit: case track (U3).

import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { stepKey } from "@yard/core";
import type { CaseProgress, Goal, StepGoals, Sym, SymbolsGoal } from "@yard/core";
import { hunchWilds, planPlacement } from "../src/case/index.ts";

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });

function progress(steps: { key: string; goals: StepGoals; placed?: number; survived?: number; filled?: boolean }[], optional: SymbolsGoal | null = null): CaseProgress {
  return {
    steps: steps.map((s) => ({
      key: stepKey(s.key),
      def: { name: s.key, goals: s.goals, onFill: [], startProgress: [] },
      placed: s.placed ?? 0,
      survived: s.survived ?? 0,
      filled: s.filled ?? false,
    })),
    optional: optional === null ? null : { def: { key: stepKey("opt"), name: "opt", goal: optional, reward: [] }, placed: 0, filled: false },
    meter: null,
  };
}

const cellar = (calm: boolean, bottle: number, door: number) =>
  progress([
    { key: "calm", goals: [sym(1, "lips")], placed: calm ? 1 : 0, filled: calm },
    { key: "bottle", goals: [sym(2, "lens", "book")], placed: bottle, filled: bottle === 2 },
    { key: "door", goals: [sym(2, "key")], placed: door, filled: door === 2 },
    { key: "out", goals: [sym(1, "boot", "lips")] },
  ]);

const k = stepKey;

describe("planPlacement (rule 27)", () => {
  it("cellar turn 1, line C: lips fills step 1 and the lens moves on (rule 33)", () => {
    expect(planPlacement(cellar(false, 0, 0), { symbols: ["lips", "lens"], wilds: 0 }, false, [])).toEqual({
      optional: 0,
      steps: [{ key: k("calm"), n: 1 }, { key: k("bottle"), n: 1 }],
      lost: 0,
    });
  });

  it("cellar turn 1, line A: a lens cannot go on the lips step (rule 31) and is lost (rule 28)", () => {
    expect(planPlacement(cellar(false, 0, 0), { symbols: ["lens"], wilds: 0 }, false, [])).toEqual({ optional: 0, steps: [], lost: 1 });
  });

  it("cellar turn 2: Gumshoe and Duck B fill steps 2 and 3", () => {
    expect(planPlacement(cellar(true, 1, 0), { symbols: ["lens", "key", "key"], wilds: 0 }, false, [])).toEqual({
      optional: 0,
      steps: [{ key: k("bottle"), n: 1 }, { key: k("door"), n: 2 }],
      lost: 0,
    });
  });

  it("chooses the placement that finishes the most steps, whatever the card order", () => {
    const p = progress([
      { key: "a", goals: [sym(1, "lens", "lips")] },
      { key: "b", goals: [sym(1, "lips")] },
    ]);
    const expected = { optional: 0, steps: [{ key: k("a"), n: 1 }, { key: k("b"), n: 1 }], lost: 0 };
    expect(planPlacement(p, { symbols: ["lips", "lens"], wilds: 0 }, false, [])).toEqual(expected);
    expect(planPlacement(p, { symbols: ["lens", "lips"], wilds: 0 }, false, [])).toEqual(expected);
  });

  it("saves a wild for the step only a wild can fill", () => {
    const p = progress([
      { key: "a", goals: [sym(1, "boot")] },
      { key: "b", goals: [sym(1, "book")] },
    ]);
    expect(planPlacement(p, { symbols: ["boot"], wilds: 1 }, false, [])).toEqual({
      optional: 0,
      steps: [{ key: k("a"), n: 1 }, { key: k("b"), n: 1 }],
      lost: 0,
    });
  });

  it("stops at a Defeat step that is not yet true (rule 33) and passes one that is", () => {
    const defeat: Goal = { goal: "defeat", enemy: "all" };
    const p = progress([
      { key: "a", goals: [sym(1, "key")] },
      { key: "fight", goals: [defeat] },
      { key: "c", goals: [sym(1, "key")] },
    ]);
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, false, [])).toEqual({ optional: 0, steps: [{ key: k("a"), n: 1 }], lost: 1 });
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, false, [k("fight")])).toEqual({
      optional: 0,
      steps: [{ key: k("a"), n: 1 }, { key: k("c"), n: 1 }],
      lost: 0,
    });
  });

  it("passes a later Survive step whose turns are already survived (rules 37, 141), so the key goes on A and the lens on C", () => {
    const survive: Goal = { goal: "survive", turns: 1 };
    const caseWith = (b: StepGoals) =>
      progress([
        { key: "a", goals: [sym(1, "lens", "key")] },
        { key: "b", goals: b, survived: 1 },
        { key: "c", goals: [sym(1, "lens")] },
        { key: "d", goals: [sym(5, "boot")] },
      ]);
    const best = { optional: 0, steps: [{ key: k("a"), n: 1 }, { key: k("c"), n: 1 }], lost: 0 };
    expect(planPlacement(caseWith([survive]), { symbols: ["lens", "key"], wilds: 0 }, false, [])).toEqual(best);
    // A two-way step whose Survive way is met fills at once too, asking for no boot.
    expect(planPlacement(caseWith([sym(1, "boot"), survive]), { symbols: ["lens", "key"], wilds: 0 }, false, [])).toEqual(best);
  });

  it("the optional step takes what it can first when chosen (rule 42)", () => {
    const p = progress([{ key: "desk", goals: [sym(2, "key")] }], sym(1, "key"));
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, true, [])).toEqual({ optional: 1, steps: [{ key: k("desk"), n: 1 }], lost: 0 });
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, false, [])).toEqual({ optional: 0, steps: [{ key: k("desk"), n: 2 }], lost: 0 });
  });
});

const HUNCH = { threshold: 4, wilds: 1, allFive: 2 };

describe("hunchWilds (rule 26)", () => {
  it.each([
    [[["lips"], ["lens"]], 0],
    [[["boot"], ["lens", "key"], ["lips"]], 1],
    [[["boot", "lens"], ["lips", "key"], ["book"]], 2],
    [[["wild"], ["boot"], ["lens"], ["lips"]], 0],
  ] as const)("%j gives %i", (spent, wilds) => {
    expect(hunchWilds(spent, HUNCH, 0)).toBe(wilds);
  });

  it("Eureka adds to a Hunch that fires, and only then", () => {
    expect(hunchWilds([["boot"], ["lens", "key"], ["lips"]], HUNCH, 1)).toBe(2);
    expect(hunchWilds([["boot"], ["lens"]], HUNCH, 1)).toBe(0);
  });
});

describe("planPlacement against a brute-force oracle (rule 27)", () => {
  const symArb = fc.constantFrom<Sym>("boot", "lens", "lips", "key", "book");
  const goalArb = fc.record({
    accepts: fc.uniqueArray(symArb, { minLength: 1, maxLength: 2 }),
    count: fc.integer({ min: 1, max: 3 }),
    placed: fc.integer({ min: 0, max: 2 }),
  });
  const caseArb = fc.array(goalArb, { minLength: 1, maxLength: 3 });
  const poolArb = fc.record({ symbols: fc.array(symArb, { maxLength: 5 }), wilds: fc.integer({ min: 0, max: 2 }) });

  type G = { accepts: Sym[]; count: number; placed: number };
  const build = (goals: G[]) =>
    progress(goals.map((g, i) => ({ key: `s${i}`, goals: [sym(g.count, ...(g.accepts as [Sym, ...Sym[]]))], placed: Math.min(g.placed, g.count - 1) })));

  /** Every way to send each symbol to a step or to nowhere; the best legal score by rule 27. */
  function oracle(goals: G[], pool: { symbols: Sym[]; wilds: number }): [number, number] {
    const items: (Sym | "wild")[] = [...pool.symbols, ...Array<"wild">(pool.wilds).fill("wild")];
    const needs = goals.map((g) => g.count - Math.min(g.placed, g.count - 1));
    let best: [number, number] = [-1, -1];
    const dest = items.map(() => -1);
    const visit = (i: number): void => {
      if (i === items.length) {
        const got = goals.map((_, s) => dest.filter((d) => d === s).length);
        let filled = 0;
        while (filled < goals.length && got[filled] === needs[filled]) filled++;
        // Only the current step takes progress: nothing beyond the step left current, and no overfill.
        if (got.some((n, s) => s > filled && n > 0) || got.some((n, s) => n > needs[s]!)) return;
        const progress = filled < goals.length ? goals[filled]!.count - needs[filled]! + got[filled]! : 0;
        if (filled > best[0] || (filled === best[0] && progress > best[1])) best = [filled, progress];
        return;
      }
      for (let d = -1; d < goals.length; d++) {
        const item = items[i]!;
        if (d >= 0 && item !== "wild" && !goals[d]!.accepts.includes(item)) continue;
        dest[i] = d;
        visit(i + 1);
      }
    };
    visit(0);
    return best;
  }

  function scoreOf(goals: G[], alloc: ReturnType<typeof planPlacement>): [number, number] {
    const p = build(goals);
    let filled = 0;
    for (const s of p.steps) {
      const n = alloc.steps.find((a) => a.key === s.key)?.n ?? 0;
      const size = (s.def.goals[0] as SymbolsGoal).count;
      if (s.placed + n >= size && filled === p.steps.indexOf(s)) filled++;
      else return [filled, s.placed + n];
    }
    return [filled, 0];
  }

  it("rule 27: finishes as many steps, and leaves as much progress, as the best of every possible placement", () => {
    fc.assert(
      fc.property(caseArb, poolArb, (goals, pool) => {
        const alloc = planPlacement(build(goals), pool, false, []);
        expect(scoreOf(goals, alloc)).toEqual(oracle(goals, pool));
        const placed = alloc.steps.reduce((n, s) => n + s.n, 0);
        expect(placed + alloc.lost).toBe(pool.symbols.length + pool.wilds);
      }),
      { numRuns: 300 },
    );
  });

  it("rule 27: the order of the spent symbols never matters", () => {
    fc.assert(
      fc.property(caseArb, poolArb, fc.integer({ min: 0, max: 1000 }), (goals, pool, rot) => {
        const n = pool.symbols.length;
        const rotated = n === 0 ? [] : [...pool.symbols.slice(rot % n), ...pool.symbols.slice(0, rot % n)].reverse();
        const p = build(goals);
        expect(planPlacement(p, { symbols: rotated, wilds: pool.wilds }, false, [])).toEqual(planPlacement(p, pool, false, []));
      }),
      { numRuns: 300 },
    );
  });
});
