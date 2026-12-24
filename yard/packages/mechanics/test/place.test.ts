// Rules 26-28, 31, 33, 42, 183: Hunch and placement. Unit: case track (U3).

import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { enemyId, stepKey } from "@yard/core";
import type { CaseProgress, Goal, StepGoals, Sym, SymbolsGoal } from "@yard/core";
import { holdsNow, hunchWilds, planPlacement, planPlacementDetail } from "../src/case/index.ts";
import type { Wish } from "../src/case/index.ts";

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });

type StepSpec = { key: string; goals: StepGoals; placed?: number; filled?: boolean };

/** Progress with these beats (rule 183). */
function beats(groups: StepSpec[][], optional: SymbolsGoal | null = null): CaseProgress {
  return {
    beats: groups.map((g) => ({
      steps: g.map((s) => ({
        key: stepKey(s.key),
        def: { name: s.key, goals: s.goals, onFill: [], startProgress: [] },
        placed: s.placed ?? 0,
        filled: s.filled ?? false,
      })),
    })),
    optional: optional === null ? null : { def: { key: stepKey("opt"), name: "opt", goal: optional, reward: [] }, placed: 0, filled: false },
    meter: null,
    held: { symbols: [], wilds: 0 },
  };
}

/** Steps in order, each its own beat. */
const progress = (steps: StepSpec[], optional: SymbolsGoal | null = null): CaseProgress => beats(steps.map((s) => [s]), optional);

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
    expect(planPlacement(cellar(false, 0, 0), { symbols: ["lips", "lens"], wilds: 0 }, null, [])).toEqual({
      optional: 0,
      steps: [{ key: k("calm"), n: 1 }, { key: k("bottle"), n: 1 }],
      held: 0,
      lost: 0,
    });
  });

  // Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat
  // has only its Defeat left). On any other turn a symbol no open step takes is lost".
  it("cellar turn 1, line A: a lens cannot go on the lips step (rule 31), and with the lips step open it is lost, not held for the bottle (rule 28)", () => {
    expect(planPlacement(cellar(false, 0, 0), { symbols: ["lens"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 0, lost: 1 });
  });

  it("rule 28: while a symbol step is open nothing is held, however many later steps would take it", () => {
    expect(planPlacement(cellar(false, 0, 0), { symbols: ["lens", "book", "book", "boot"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 0, lost: 4 });
    expect(planPlacement(cellar(true, 2, 2), { symbols: ["lens", "book"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 0, lost: 2 });
  });

  // Ruling 10 (2026-12-04): "symbols that no open step takes are held and placed when the next beat opens (they are lost
  // only when the case has no later step that takes them)", kept by ruling 16 for a beat with only its Defeat left.
  it("rule 28: with only a Defeat open, later steps hold as many as they still need, and the rest is lost", () => {
    const defeat: Goal = { goal: "defeat", enemy: enemyId("rat") };
    const p = progress([
      { key: "fight", goals: [defeat] },
      { key: "bottle", goals: [sym(2, "lens", "book")] },
      { key: "out", goals: [sym(1, "boot", "lips")] },
    ]);
    expect(holdsNow(p, [])).toBe(true);
    expect(planPlacement(p, { symbols: ["lens", "book", "book", "boot", "key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 3, lost: 2 });
  });

  it("cellar turn 2: Gumshoe and Duck B fill steps 2 and 3", () => {
    expect(planPlacement(cellar(true, 1, 0), { symbols: ["lens", "key", "key"], wilds: 0 }, null, [])).toEqual({
      optional: 0,
      steps: [{ key: k("bottle"), n: 1 }, { key: k("door"), n: 2 }],
      held: 0,
      lost: 0,
    });
  });

  it("chooses the placement that finishes the most steps, whatever the card order", () => {
    const p = progress([
      { key: "a", goals: [sym(1, "lens", "lips")] },
      { key: "b", goals: [sym(1, "lips")] },
    ]);
    const expected = { optional: 0, steps: [{ key: k("a"), n: 1 }, { key: k("b"), n: 1 }], held: 0, lost: 0 };
    expect(planPlacement(p, { symbols: ["lips", "lens"], wilds: 0 }, null, [])).toEqual(expected);
    expect(planPlacement(p, { symbols: ["lens", "lips"], wilds: 0 }, null, [])).toEqual(expected);
  });

  it("saves a wild for the step only a wild can fill", () => {
    const p = progress([
      { key: "a", goals: [sym(1, "boot")] },
      { key: "b", goals: [sym(1, "book")] },
    ]);
    expect(planPlacement(p, { symbols: ["boot"], wilds: 1 }, null, [])).toEqual({
      optional: 0,
      steps: [{ key: k("a"), n: 1 }, { key: k("b"), n: 1 }],
      held: 0,
      lost: 0,
    });
  });

  it("stops at a Defeat step that is not yet true (rule 33) and passes one that is", () => {
    const defeat: Goal = { goal: "defeat", enemy: enemyId("rat") };
    const p = progress([
      { key: "a", goals: [sym(1, "key")] },
      { key: "fight", goals: [defeat] },
      { key: "c", goals: [sym(1, "key")] },
    ]);
    // The second key stops at the Defeat; the spend began on a symbol step, so it is lost, not held (rule 28, ruling 16).
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("a"), n: 1 }], held: 0, lost: 1 });
    // A spend with the Defeat open holds it for the step after.
    expect(planPlacement(progress([{ key: "a", goals: [sym(1, "key")], placed: 1, filled: true }, { key: "fight", goals: [defeat] }, { key: "c", goals: [sym(1, "key")] }]), { symbols: ["key", "key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 1, lost: 1 });
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, null, [k("fight")])).toEqual({
      optional: 0,
      steps: [{ key: k("a"), n: 1 }, { key: k("c"), n: 1 }],
      held: 0,
      lost: 0,
    });
  });

  it("the optional step takes what it can first when chosen (rule 42)", () => {
    const p = progress([{ key: "desk", goals: [sym(2, "key")] }], sym(1, "key"));
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, k("opt"), [])).toEqual({ optional: 1, steps: [{ key: k("desk"), n: 1 }], held: 0, lost: 0 });
    expect(planPlacement(p, { symbols: ["key", "key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("desk"), n: 2 }], held: 0, lost: 0 });
  });

  it("not chosen first, the optional step takes what the case would lose, and the case spends the symbols it does not take (rule 42)", () => {
    const p = progress([{ key: "desk", goals: [sym(1, "key", "lens")] }], sym(1, "key"));
    expect(planPlacement(p, { symbols: ["key", "lens", "boot"], wilds: 0 }, null, [])).toEqual({ optional: 1, steps: [{ key: k("desk"), n: 1 }], held: 0, lost: 1 });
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

// The owner's rule for every game: it never chooses for the player. What he puts on a step lies there, and what he marks goes first.
describe("where he puts them himself", () => {
  const brothers = () => beats([[{ key: "ray", goals: [sym(6, "lips", "book")] }, { key: "roy", goals: [sym(6, "lens", "lips")] }]], sym(2, "lips", "key"));
  const laid = (symbols: Sym[], wilds: number, first: string | null, ...wishes: readonly { on: string; symbols?: Sym[]; wilds?: number; made?: number }[]) => {
    const said: Wish[] = wishes.map((w) => ({ key: k(w.on), take: { symbols: w.symbols ?? [], wilds: w.wilds ?? 0 }, made: w.made ?? 0 }));
    const p = planPlacementDetail(brothers(), { symbols, wilds }, first === null ? null : k(first), [], undefined, said);
    return { opt: p.optional, ...Object.fromEntries(p.steps.map((s) => [s.key, s.take])) } as Record<string, { symbols: readonly Sym[]; wilds: number }>;
  };

  // Regression (a player, 2026-12-24): with a lens on Roy's step already the lips dropped there went to Ray's, so the step refused the card.
  it("a card lies on the step it was put on, whatever else of the turn lies there", () => {
    expect(laid(["lens", "lips"], 0, null)["ray"]).toEqual({ symbols: ["lips"], wilds: 0 });
    expect(laid(["lens", "lips"], 0, null, { on: "roy", symbols: ["lips"] })["roy"]).toEqual({ symbols: ["lens", "lips"], wilds: 0 });
  });

  it("put on the optional step it lies there alone, and the rest goes on the case", () => {
    const got = laid(["lips", "key", "lips"], 0, null, { on: "opt", symbols: ["lips"] });
    expect([got["opt"], got["ray"]]).toEqual([{ symbols: ["lips", "key"], wilds: 0 }, { symbols: ["lips"], wilds: 0 }]);
  });

  it("the marked step takes all it can, the optional one too, after what was put elsewhere by hand", () => {
    expect(laid(["lips", "lips", "book"], 1, "roy")).toMatchObject({ roy: { symbols: ["lips", "lips"], wilds: 1 }, ray: { symbols: ["book"], wilds: 0 } });
    expect(laid(["lips", "lips"], 1, "opt")["opt"]).toEqual({ symbols: ["lips", "lips"], wilds: 0 });
    expect(laid(["lips", "lips"], 0, "roy", { on: "ray", symbols: ["lips"] })).toMatchObject({ roy: { symbols: ["lips"] }, ray: { symbols: ["lips"] } });
    expect(laid(["lips", "lips"], 0, "opt", { on: "ray", symbols: ["lips"] })).toMatchObject({ opt: { symbols: ["lips"] }, ray: { symbols: ["lips"] } });
  });

  it("a step that waits takes what is put on it or marked for it once those before it fill", () => {
    const p = progress([{ key: "a", goals: [sym(1, "lens", "lips")] }, { key: "b", goals: [sym(3, "lips", "book")] }]);
    const to = (first: string | null, wishes: Wish[]) => planPlacementDetail(p, { symbols: ["lens", "lips"], wilds: 0 }, first === null ? null : k(first), [], undefined, wishes).steps.map((s) => [s.key, ...s.take.symbols]);
    expect(to(null, [{ key: k("a"), take: { symbols: ["lips"], wilds: 0 }, made: 0 }])).toEqual([["a", "lips"]]);
    expect(to(null, [{ key: k("b"), take: { symbols: ["lips"], wilds: 0 }, made: 0 }])).toEqual([["a", "lens"], ["b", "lips"]]);
    expect(to("b", [])).toEqual([["a", "lens"], ["b", "lips"]]);
  });
});

describe("planPlacement over beats (rules 27, 33, 183)", () => {
  it("steps of one beat take progress in any order: a lens and a lips go to the two steps that take them", () => {
    const p = beats([[{ key: "who", goals: [sym(1, "lips", "boot")] }, { key: "board", goals: [sym(2, "lens", "book")] }], [{ key: "stairs", goals: [sym(3, "boot", "key")] }]]);
    expect(planPlacement(p, { symbols: ["lens", "lips"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("who"), n: 1 }, { key: k("board"), n: 1 }], held: 0, lost: 0 });
  });

  it("finishes the most steps: a key goes to the step it fills, not the larger one it would only add to (rule 27)", () => {
    const p = beats([[{ key: "big", goals: [sym(3, "lens", "key")] }, { key: "small", goals: [sym(1, "key")] }]]);
    expect(planPlacement(p, { symbols: ["key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("small"), n: 1 }], held: 0, lost: 0 });
  });

  it("symbols left when a beat's last step fills move on to the next beat (rule 33); a beat not filled keeps them", () => {
    const p = beats([[{ key: "a", goals: [sym(1, "lips")] }, { key: "b", goals: [sym(1, "lens")] }], [{ key: "c", goals: [sym(2, "key")] }]]);
    expect(planPlacement(p, { symbols: ["lens", "lips", "key"], wilds: 0 }, null, [])).toEqual({
      optional: 0,
      steps: [{ key: k("a"), n: 1 }, { key: k("b"), n: 1 }, { key: k("c"), n: 1 }],
      held: 0,
      lost: 0,
    });
    // Without the lips the beat stays open, and the key cannot reach the next one: with a symbol step open it is lost (rule 28, ruling 16).
    expect(planPlacement(p, { symbols: ["lens", "key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("b"), n: 1 }], held: 0, lost: 1 });
  });

  it("a Defeat step not yet true holds its beat open but not its partner: spends still go on the symbol step beside it (rule 35)", () => {
    const sal: Goal = { goal: "defeat", enemy: enemyId("big_sal") };
    const p = beats([[{ key: "door", goals: [sym(1, "key")], placed: 1, filled: true }], [{ key: "defeat_sal", goals: [sal] }, { key: "ledger", goals: [sym(3, "lens", "book")] }], [{ key: "out", goals: [sym(1, "lens")] }]]);
    // The fourth symbol cannot pass Sal: the ledger took symbols as the spend began, so it is lost, not held (rule 28, ruling 16).
    expect(planPlacement(p, { symbols: ["lens", "lens", "book", "lens"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("ledger"), n: 3 }], held: 0, lost: 1 });
    // The next spend, with only Sal left in the beat, is held for the step after it.
    const ledgerDone = beats([[{ key: "door", goals: [sym(1, "key")], placed: 1, filled: true }], [{ key: "defeat_sal", goals: [sal] }, { key: "ledger", goals: [sym(3, "lens", "book")], placed: 3, filled: true }], [{ key: "out", goals: [sym(1, "lens")] }]]);
    expect(planPlacement(ledgerDone, { symbols: ["lens", "lens"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [], held: 1, lost: 1 });
    // Once Sal has been defeated, before or after the beat opened, the ledger's fill passes the last lens on.
    expect(planPlacement(p, { symbols: ["lens", "lens", "book", "lens"], wilds: 0 }, null, [k("defeat_sal")])).toEqual({
      optional: 0,
      steps: [{ key: k("ledger"), n: 3 }, { key: k("out"), n: 1 }],
      held: 0,
      lost: 0,
    });
  });

  it("then leaves the most progress on the steps left open: the key fills the step with none on it, so the other keeps its two (rule 27)", () => {
    const p = beats([[{ key: "half", goals: [sym(3, "key")], placed: 2 }, { key: "empty", goals: [sym(1, "key")] }]]);
    expect(planPlacement(p, { symbols: ["key"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("empty"), n: 1 }], held: 0, lost: 0 });
  });

  it("a tie goes to the leftmost step (rule 27)", () => {
    const p = beats([[{ key: "left", goals: [sym(2, "lens")] }, { key: "right", goals: [sym(2, "lens")] }]]);
    expect(planPlacement(p, { symbols: ["lens"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("left"), n: 1 }], held: 0, lost: 0 });
    // Finishing a step comes first: two lenses fill the left step rather than putting one on each.
    expect(planPlacement(p, { symbols: ["lens", "lens"], wilds: 0 }, null, [])).toEqual({ optional: 0, steps: [{ key: k("left"), n: 2 }], held: 0, lost: 0 });
  });
});

/** A step for the oracle: symbols, or a Defeat that is already true or not. */
type G = { accepts: Sym[]; count: number; placed: number } | { defeat: boolean };

describe("planPlacement against a brute-force oracle (rules 27, 28, 33, 183; ruling 16)", () => {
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

  it("rules 27, 28: no other placement finishes more steps, leaves more progress on the steps left open (held symbols included), or puts more on a step further left", () => {
    fc.assert(
      fc.property(caseArb, poolArb, (bs, pool) => {
        const alloc = planPlacement(build(bs), pool, null, doneKeys(bs));
        const got = bs.flatMap((b, bi) => b.map((_, i) => alloc.steps.find((a) => a.key === keyOf(bi, i))?.n ?? 0));
        expect(score(bs, got, alloc.held)).toEqual(oracle(bs, pool));
        const placed = alloc.steps.reduce((n, s) => n + s.n, 0);
        expect(placed + alloc.held + alloc.lost).toBe(pool.symbols.length + pool.wilds);
      }),
      { numRuns: 2000 },
    );
  });

  it("rule 27: the order of the spent symbols never matters", () => {
    fc.assert(
      fc.property(caseArb, poolArb, fc.integer({ min: 0, max: 1000 }), (bs, pool, rot) => {
        const n = pool.symbols.length;
        const rotated = n === 0 ? [] : [...pool.symbols.slice(rot % n), ...pool.symbols.slice(0, rot % n)].reverse();
        const p = build(bs);
        expect(planPlacement(p, { symbols: rotated, wilds: pool.wilds }, null, doneKeys(bs))).toEqual(planPlacement(p, pool, null, doneKeys(bs)));
      }),
      { numRuns: 300 },
    );
  });
});
