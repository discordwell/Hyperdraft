// How a case is worked (rules 26-45, 60-62), on small cases of this file's own: where the symbols you spend go, what is kept
// and what is lost, and what ends a case.

import { describe, expect, it } from "vitest";
import type { GameState, Op, Sym } from "@yard/core";
import { cardUid, flagId, legalActions, parseSpendPayload, progressSteps, spendAction, stepKey } from "@yard/core";
import { act, ADVANCER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, skill, start, sym, symbolsGoal } from "./helpers.ts";
import { endOfTurn } from "./oracle.ts";
import type { OStep, OSym } from "./oracle.ts";

const S = (n: number, ...a: Sym[]) => [symbolsGoal(n, ...a)] as never;
const defeat = [{ goal: "defeat", enemy: DUMMY }] as never;
const last = { key: "z", goals: S(9, "boot") };
const rewrite = (key: string, n: number, ...a: Sym[]): Op => ({ op: "rewriteStep", step: { step: "key", key: stepKey(key) }, to: { name: `${key}2`, goals: S(n, ...a), onFill: [], startProgress: [] } as never });

const g = gameWith({
  cards: [
    sym("v_boot", "boot"), sym("v_lens", "lens"), sym("v_lips", "lips"), sym("v_key", "key"), sym("v_key2", "key", "key"), sym("v_lens2", "lens", "lens"), sym("v_none"),
    skill("v_fill3", ["boot"], [{ op: "fill", n: 3 }]),
    skill("v_kill", ["boot"], [{ op: "damage", amount: 50, times: 1, target: { sel: "chosen" } }, { op: "block", amount: 7 }]),
  ],
  cases: [
    caseOf("c_key", { enemies: [POST], steps: [{ key: "a", goals: S(3, "key") }, last] }),
    caseOf("c_defeat", { enemies: [DUMMY, POST], steps: [{ key: "a", goals: S(1, "lips") }, { key: "d", goals: defeat }, { key: "c", goals: S(2, "lens") }, last] }),
    // The post stands so that defeating the dummy does not clear the room (rule 181 would pass the case).
    caseOf("c_either", { enemies: [DUMMY, POST], steps: [{ key: "a", goals: [...(defeat as unknown[]), symbolsGoal(3, "boot", "lips")] as never }, last] }),
    caseOf("c_last_defeat", { enemies: [DUMMY], steps: [{ key: "d", goals: defeat }] }),
    caseOf("c_fill", { enemies: [POST], steps: [{ key: "a", goals: S(1, "lips") }, { key: "b", goals: S(2, "key") }] }),
    caseOf("c_opt", {
      enemies: [POST],
      steps: [{ key: "a", goals: S(2, "key") }],
      optional: { key: stepKey("o"), name: "o", goal: symbolsGoal(1, "key", "lips") as never, reward: [{ op: "setFlag", flag: flagId("cufflink") }] },
    }),
    caseOf("c_rewrite", {
      enemies: [POST],
      scene: { name: "Rewriter", pattern: { actions: [{ id: "w" as never, name: "Wait", effect: [] }, { id: "r" as never, name: "Rewrite", effect: [rewrite("b", 2, "book")] }], opener: ["w" as never], then: { kind: "cycle", order: ["r" as never] }, swaps: [] } },
      steps: [{ key: "a", goals: S(1, "lips") }, { key: "b", goals: S(3, "lens") }, last],
    }),
    caseOf("c_rival", {
      enemies: [ADVANCER, POST],
      steps: [{ key: "a", goals: S(3, "lips") }, { key: "b", goals: S(2, "key") }, last],
      rival: { name: "r", meter: 2, advancedBy: [ADVANCER], result: [rewrite("b", 4, "book"), { op: "setFlag", flag: flagId("letter_burned") }] },
    }),
  ],
});
const begin = (kase: string, ...first: string[]): GameState => start(g, { case: kase, deck: [...first, ...Array<string>(10 - first.length).fill("v_none")] });
const spent = (s: GameState, cards: number[], optionalFirst = false) => {
  const r = act(g, s, spendAction(cards.map(cardUid), optionalFirst));
  return { state: r.state, lost: flatEvents(r.events).find((e) => e.e === "symbolsLost")?.["n"] };
};

// R1, 1.4: the symbols are matched "in the right order".
it("what you spend finishes the most steps, then leaves the most on the open one, as a count of every way to lay it says (rules 26-29)", () => {
  const SY: Sym[] = ["boot", "lens", "lips", "key", "book"];
  let x = 987654321;
  const rnd = (n: number) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; };
  const cards = [...SY, "wild" as const].flatMap((a) => [sym(`r_${a}`, a), ...SY.map((b) => sym(`r_${a}_${b}`, a, b))]);
  for (let t = 0; t < 150; t++) {
    const steps: OStep[] = Array.from({ length: 1 + rnd(3) }, () => ({ accepts: [...new Set([SY[rnd(5)]!, SY[rnd(5)]!])], count: 1 + rnd(3), placed: 0 }));
    const hand = Array.from({ length: 5 }, () => cards[rnd(cards.length)]!);
    const cs = [1, 2, 3, 4, 5].filter(() => rnd(5) < 2).slice(0, 2);
    const gt = gameWith({ cards, cases: [caseOf("r", { enemies: [POST], steps: steps.map((st, j) => ({ key: `s${j}`, goals: S(st.count, ...st.accepts) })) })] });
    const s = end(gt, start(gt, { case: "r", deck: hand.map((c) => c.id) }), cs);
    const now = s.screen.screen === "encounter" ? progressSteps(s.screen.enc.progress) : null;
    const { filled, progress } = endOfTurn(steps, cs.map((i) => (hand[i - 1] as unknown as { symbols: OSym[] }).symbols));
    expect({ t, filled: now === null ? steps.length : now.filter((q) => q.filled).length, progress: now?.find((q) => !q.filled)?.placed ?? 0 }).toEqual({ t, filled, progress });
  }
});

// Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat has
// only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
describe("a symbol no open step takes (rule 28, rulings 10 and 16)", () => {
  it("is lost, though a later step would take it", () => {
    const { state, lost } = spent(begin("c_key", "v_boot", "v_key"), [1, 2]);
    expect([caseShape(state), lost, enc(state).progress.held.symbols]).toEqual([["1/3", "0/9"], 1, []]);
    // The spend began on a symbol step, so what stops at the Defeat after it is lost too.
    const on = spent(begin("c_defeat", "v_lips", "v_lens"), [1, 2]);
    expect([caseShape(on.state), on.lost, enc(on.state).progress.held.symbols]).toEqual([["done", "open", "0/2", "0/9"], 1, []]);
  });

  it("is held for the steps after it while the open beat has only its Defeat left", () => {
    const { state, lost } = spent(end(g, begin("c_defeat", "v_lips", "v_none", "v_none", "v_none", "v_none", "v_lens", "jab"), [1]), [6]);
    expect([enc(state).progress.held.symbols, lost]).toEqual([["lens"], undefined]);
  });
});

it("a Defeat already true is passed by, and one filled by the blow opens the next step at once (rules 33, 35)", () => {
  const hit = play(g, begin("c_defeat", "v_lips", "v_lens", "jab"), 3, 1);
  expect(caseShape(end(g, hit, [1, 2]))).toEqual(["done", "done", "1/2", "0/9"]);
  const after = end(g, begin("c_defeat", "v_lips", "v_none", "v_none", "v_none", "v_none", "jab"), [1]);
  expect(caseShape(play(g, after, 6, 1))).toEqual(["done", "done", "0/2", "0/9"]);
});

it("a step with two ways is filled by either (rule 37)", () => {
  expect(caseShape(play(g, begin("c_either", "jab"), 1, 1))).toEqual(["done", "0/9"]);
  expect(caseShape(end(g, edit(begin("c_either", "v_boot", "v_lips"), (c) => { progressSteps(enc(c).progress)[0]!.placed = 1; }), [1, 2]))).toEqual(["done", "0/9"]);
});

it("the case is over the moment its last step fills, by a Fill or in the middle of a card (rules 38-40)", () => {
  expect(play(g, begin("c_fill", "v_fill3"), 1).run.lastEncounter).toMatchObject({ result: "victory", turns: 1 });
  const r = act(g, begin("c_last_defeat", "v_kill"), { t: "play", card: cardUid(1), target: 1 as never });
  expect([r.state.run.lastEncounter?.result, flatEvents(r.events).some((e) => e.e === "block")]).toEqual(["victory", false]);
});

it("the optional step takes symbols only when it is chosen, first and once, and never has to be filled (rules 41-43)", () => {
  const s = begin("c_opt", "v_key", "v_lips");
  expect(enc(end(g, s, [1])).progress.optional).toMatchObject({ placed: 0, filled: false });
  expect(end(g, begin("c_opt", "v_key2"), [1]).run.lastEncounter?.result).toBe("victory");
  // It takes the lips, so that the key goes to the case.
  const first = end(g, s, [1, 2], true);
  expect([enc(first).progress.optional?.filled, caseShape(first), first.run.flags.includes("cufflink" as never)]).toEqual([true, ["1/2"], true]);
  const offers = (x: GameState) => legalActions(g, x).some((a) => a.action.t === "endTurn" && parseSpendPayload(a.action.payload)!.optionalFirst);
  expect([offers(s), offers(end(g, edit(s, (c) => { enc(c).piles.unseen.unshift(...enc(c).piles.unseen.splice(3)); }), [2], true))]).toEqual([true, false]);
});

it("a step that is changed keeps what was on it, up to its new size, and a filled one is left alone (rules 44, 45)", () => {
  const on = (placed: number, filled = false) => caseShape(end(g, end(g, edit(begin("c_rewrite"), (c) => {
    const [a, b] = progressSteps(enc(c).progress);
    a!.filled = true;
    Object.assign(b!, { placed, filled });
  }))));
  expect([on(1), on(3, true)]).toEqual([["done", "1/2", "0/9"], ["done", "done", "0/9"]]);
});

it("a rival gets on by whoever works for him: his meter's end comes once, the fight goes on, and a beaten man works no more (rules 60-62)", () => {
  let s = end(g, begin("c_rival"));
  expect(enc(s).progress.meter).toMatchObject({ filled: 1, done: false });
  s = end(g, s);
  expect([enc(s).progress.meter!.done, s.run.flags.includes("letter_burned" as never), progressSteps(enc(s).progress)[1]!.def.goals]).toEqual([true, true, S(4, "book")]);
  s = end(g, edit(s, (c) => { c.run.flags = []; }));
  expect(s.run.flags).toEqual([]);
  const alone = edit(begin("c_rival", "v_kill"), (c) => { enc(c).player.energy = 3; });
  expect(enc(end(g, play(g, alone, 1, 1))).progress.meter).toMatchObject({ filled: 0 });
});
