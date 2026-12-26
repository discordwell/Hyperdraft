// Where the symbols of a turn lie. The owner's rule for every game: it never chooses for the player. What he puts on a step lies there, and what he marks goes first;
// the rest lies where it does the most, as the page says before he lets go.

import { expect, test } from "vitest";
import fc from "fast-check";
import { enemyId, stepKey as k } from "@yard/core";
import type { CaseProgress, StepGoals, Sym, SymbolsGoal } from "@yard/core";
import { planPlacementDetail } from "../src/case/index.ts";
import type { Take, Wish } from "../src/case/index.ts";

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });
type StepSpec = { key: string; goals: StepGoals; placed?: number; filled?: boolean };

/** Progress with these beats (rule 183). */
function beats(groups: StepSpec[][], optional: SymbolsGoal | null = null): CaseProgress {
  return {
    beats: groups.map((g) => ({
      steps: g.map((s) => ({
        key: k(s.key),
        def: { name: s.key, goals: s.goals, onFill: [], startProgress: [] },
        placed: s.placed ?? 0,
        filled: s.filled ?? false,
      })),
    })),
    optional: optional === null ? null : { def: { key: k("opt"), name: "opt", goal: optional, reward: [] }, placed: 0, filled: false },
    meter: null,
    held: { symbols: [], wilds: 0 },
  };
}


// A player, 2026-12-24: with a lens on Roy's step already the lips dropped there went to Ray's, so the step refused the card.
test("a card lies on the step it was put on, whatever else of the turn lies there, and the marked step takes all it can after that", () => {
  const brothers = beats([[{ key: "ray", goals: [sym(6, "lips", "book")] }, { key: "roy", goals: [sym(6, "lens", "lips")] }]], sym(2, "lips", "key"));
  const laid = (symbols: Sym[], first: string | null, ...on: readonly string[]) => {
    const wishes = on.map((step): Wish => ({ key: k(step), take: { symbols: ["lips"], wilds: 0 }, made: 0 })), p = planPlacementDetail(brothers, { symbols, wilds: 0 }, first === null ? null : k(first), [], undefined, wishes);
    return Object.fromEntries([["opt", p.optional.symbols], ...p.steps.map((s) => [s.key, s.take.symbols])]) as Readonly<Record<string, readonly Sym[]>>;
  };
  expect([laid(["lens", "lips"], null)["ray"], laid(["lens", "lips"], null, "roy")["roy"]]).toEqual([["lips"], ["lens", "lips"]]);
  expect(laid(["lips", "key", "lips"], null, "opt")).toMatchObject({ opt: ["lips", "key"], ray: ["lips"] });
  expect(laid(["lips", "lips", "book"], "roy")).toMatchObject({ roy: ["lips", "lips"], ray: ["book"] });
  expect([laid(["lips", "lips"], "roy", "ray"), laid(["lips", "lips"], "opt", "ray")]).toMatchObject([{ roy: ["lips"], ray: ["lips"] }, { opt: ["lips"], ray: ["lips"] }]);
  // On a step that still waits it lies once those before it have filled.
  const waits = beats([[{ key: "a", goals: [sym(1, "lens", "lips")] }], [{ key: "b", goals: [sym(3, "lips", "book")] }]]);
  const on = (step: string) => planPlacementDetail(waits, { symbols: ["lens", "lips"], wilds: 0 }, null, [], undefined, [{ key: k(step), take: { symbols: ["lips"], wilds: 0 }, made: 0 }]).steps.map((s) => [s.key, ...s.take.symbols]);
  expect([on("a"), on("b")]).toEqual([[["a", "lips"]], [["a", "lens"], ["b", "lips"]]]);
});

/** A step for the oracle: symbols, or a Defeat that is already true or not. */
type G = { accepts: Sym[]; count: number; placed: number } | { defeat: boolean };

const symArb = fc.constantFrom<Sym>("boot", "lens", "lips", "key", "book");
const symbolGoalArb = fc.record({
  accepts: fc.uniqueArray(symArb, { minLength: 1, maxLength: 2 }),
  count: fc.integer({ min: 1, max: 3 }),
  placed: fc.integer({ min: 0, max: 2 }),
});
const goalArb: fc.Arbitrary<G> = fc.oneof({ weight: 5, arbitrary: symbolGoalArb }, { weight: 1, arbitrary: fc.record({ defeat: fc.boolean() }) });
/** One to three beats of one or two steps, four steps at most. */
const caseArb = fc.array(fc.array(goalArb, { minLength: 1, maxLength: 2 }), { minLength: 1, maxLength: 3 }).filter((bs) => bs.flat().length <= 4);
const poolArb = fc.record({ symbols: fc.array(symArb, { maxLength: 5 }), wilds: fc.integer({ min: 0, max: 2 }) });
type Pool = { symbols: Sym[]; wilds: number };

const keyOf = (b: number, i: number) => `b${b}s${i}`;
const need = (g: G) => ("defeat" in g ? 0 : g.count - Math.min(g.placed, g.count - 1));
const build = (bs: G[][]) =>
  beats(
    bs.map((b, bi) =>
      b.map((g, i): StepSpec => ("defeat" in g ? { key: keyOf(bi, i), goals: [{ goal: "defeat", enemy: enemyId("rat") }] } : { key: keyOf(bi, i), goals: [sym(g.count, ...(g.accepts as [Sym, ...Sym[]]))], placed: Math.min(g.placed, g.count - 1) })),
    ),
  );
const doneKeys = (bs: G[][]) => bs.flatMap((b, bi) => b.flatMap((g, i) => ("defeat" in g && g.defeat ? [k(keyOf(bi, i))] : [])));

/** Rule 27's score of what each step got, in the case's order: steps finished, progress on the steps left open (what later steps hold included, rule 28), and what each step got. */
function score(bs: G[][], got: readonly number[], held: number): { filled: number; progress: number; got: readonly number[] } {
  let at = 0;
  let filled = 0;
  for (const b of bs) {
    let progress = 0;
    let complete = true;
    for (const g of b) {
      const n = got[at++]!;
      if ("defeat" in g ? g.defeat : n >= need(g)) filled++;
      else {
        complete = false;
        progress += "defeat" in g ? 0 : Math.min(g.placed, g.count - 1) + n;
      }
    }
    if (!complete) return { filled, progress: progress + held, got };
  }
  return { filled, progress: 0, got };
}

const better = (a: ReturnType<typeof score>, b: ReturnType<typeof score>): boolean => {
  if (a.filled !== b.filled) return a.filled > b.filled;
  if (a.progress !== b.progress) return a.progress > b.progress;
  const i = a.got.findIndex((n, j) => n !== b.got[j]);
  return i !== -1 && a.got[i]! > b.got[i]!;
};

/**
 * Every way to send each symbol to a step, to be held for a step, or to nowhere, kept when legal (31, 33, 35, 183;
 * held only for a step after the open beat, within what it still needs, 28), and the best by rule 27.
 */
/** Ruling 16: the first beat with a step still to fill has only Defeats not yet true among those steps. */
function holdsAtStart(bs: G[][]): boolean {
  for (const b of bs) {
    const waiting = b.filter((g) => !("defeat" in g && g.defeat));
    if (waiting.length > 0) return waiting.every((g) => "defeat" in g);
  }
  return false;
}

function oracle(bs: G[][], pool: Pool): ReturnType<typeof score> {
  const flat = bs.flat();
  const beatOf = bs.flatMap((b, bi) => b.map(() => bi));
  const items: (Sym | "wild")[] = [...pool.symbols, ...Array<"wild">(pool.wilds).fill("wild")];
  let best: ReturnType<typeof score> | null = null;
  const got = flat.map(() => 0);
  const held = flat.map(() => 0);
  const visit = (i: number): void => {
    if (i === items.length) {
      // A beat takes symbols only once every beat before it is complete.
      let open = 0;
      for (let at = 0; open < bs.length; open++) {
        const b = bs[open]!;
        if (!b.every((g, j) => ("defeat" in g ? g.defeat : got[at + j]! >= need(g)))) break;
        at += b.length;
      }
      if (got.some((n, s) => n > 0 && beatOf[s]! > open)) return;
      if (held.some((n, s) => n > 0 && beatOf[s]! <= open)) return;
      // Ruling 16: held only when the beat open as the placement starts has only a Defeat not yet true left.
      if (!holdsAtStart(bs) && held.some((n) => n > 0)) return;
      const sc = score(bs, got, held.reduce((a, n) => a + n, 0));
      if (best === null || better(sc, best)) best = { ...sc, got: [...got] };
      return;
    }
    visit(i + 1);
    for (let d = 0; d < flat.length; d++) {
      const g = flat[d]!;
      const item = items[i]!;
      if ("defeat" in g || (item !== "wild" && !g.accepts.includes(item)) || got[d]! + held[d]! >= need(g)) continue;
      got[d]!++;
      visit(i + 1);
      got[d]!--;
      held[d]!++;
      visit(i + 1);
      held[d]!--;
    }
  };
  visit(0);
  return best!;
}

// Rules 27, 28, 33 and 183, with rulings 10 and 16 (2026-12-04) on what is held for a later step.
test("no other placement finishes more steps, leaves more on the steps left open, or puts more on a step further left, and every symbol is placed, held or lost", () => {
  fc.assert(
    fc.property(caseArb, poolArb, (bs, pool) => {
      const plan = planPlacementDetail(build(bs), pool, null, doneKeys(bs)), size = (t: Take | undefined): number => (t === undefined ? 0 : t.symbols.length + t.wilds);
      const got = bs.flatMap((b, bi) => b.map((_, i) => size(plan.steps.find((a) => a.key === keyOf(bi, i))?.take)));
      expect(score(bs, got, size(plan.held))).toEqual(oracle(bs, pool));
      expect(plan.steps.reduce((n, s) => n + size(s.take), size(plan.held)) + plan.lost).toBe(pool.symbols.length + pool.wilds);
    }),
    { numRuns: 1000, seed: 25 },
  );
});
