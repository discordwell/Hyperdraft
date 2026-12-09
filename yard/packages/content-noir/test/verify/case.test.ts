// Rules 26-29 (spending), 33-45 (the case) and 60-62 (rivals), each from the
// smallest state that tells the stated behaviour from a wrong one.

import { describe, expect, it } from "vitest";
import type { GameState, Op, Sym } from "@yard/core";
import { cardUid, enemyId, flagId, legalActions, parseSpendPayload, progressSteps, spendAction, stepKey } from "@yard/core";
import { act, ADVANCER, caseOf, caseShape, DUMMY, edit, enc, end, flatEvents, gameWith, play, POST, skill, start, sym, symbolsGoal } from "./helpers.ts";
import { endOfTurn } from "./oracle.ts";
import type { OStep, OSym } from "./oracle.ts";

const S = (n: number, ...a: Sym[]) => [symbolsGoal(n, ...a)] as never;
const defeat = (enemy: string) => ({ goal: "defeat", enemy }) as never;

const cards = [
  sym("v_boot", "boot"), sym("v_lens", "lens"), sym("v_lips", "lips"), sym("v_key", "key"), sym("v_book", "book"), sym("v_wild", "wild"),
  sym("v_bl", "boot", "lens"), sym("v_lk", "lips", "key"), sym("v_kb", "key", "book"), sym("v_lb", "lips", "book"), sym("v_none"),
  sym("v_lens2", "lens", "lens"), sym("v_key2", "key", "key"),
  skill("v_both_bl", ["boot", "lens"], [], 0, ["both"]),
  skill("v_both_lens", ["lens"], [], 0, ["both"]),
  skill("v_fill1", ["boot"], [{ op: "fill", n: 1 }]),
  skill("v_fill3", ["boot"], [{ op: "fill", n: 3 }]),
  skill("v_kill", ["boot"], [{ op: "damage", amount: 50, times: 1, target: { sel: "chosen" } }, { op: "block", amount: 7 }]),
];

const rewriteTo = (key: string, n: number, ...a: Sym[]): Op => ({ op: "rewriteStep", step: { step: "key", key: stepKey(key) }, to: { name: `${key}2`, goals: S(n, ...a), onFill: [], startProgress: [] } as never });

const cases = [
  caseOf("c_two", { enemies: [POST], steps: [{ key: "a", goals: S(1, "lens", "key") }, { key: "b", goals: S(1, "key") }, { key: "z", goals: S(9, "boot") }] }),
  caseOf("c_tie", { enemies: [POST], steps: [{ key: "a", goals: S(1, "lens", "key") }, { key: "b", goals: S(3, "lens", "book") }] }),
  caseOf("c_big", { enemies: [POST], steps: [{ key: "a", goals: S(30, "boot", "lens", "lips", "key", "book") }] }),
  caseOf("c_key", { enemies: [POST], steps: [{ key: "a", goals: S(3, "key") }, { key: "z", goals: S(9, "boot") }] }),
  caseOf("c_defeat_mid", { enemies: [DUMMY, POST], steps: [{ key: "a", goals: S(1, "lips") }, { key: "d", goals: [defeat(DUMMY)] as never }, { key: "c", goals: S(2, "lens") }, { key: "z", goals: S(9, "boot") }] }),
  caseOf("c_pass", { enemies: [DUMMY, POST], steps: [{ key: "a", goals: S(1, "lips", "lens") }, { key: "d", goals: [defeat(DUMMY)] as never }, { key: "c", goals: S(1, "lens") }, { key: "z", goals: S(9, "boot") }] }),
  // The post stands so that defeating the dummy does not clear the room (rule 181 would pass the case).
  caseOf("c_twoway", { enemies: [DUMMY, POST], steps: [{ key: "a", goals: [defeat(DUMMY), symbolsGoal(3, "boot", "lips")] as never }, { key: "z", goals: S(9, "book") }] }),
  caseOf("c_last_defeat", { enemies: [DUMMY, DUMMY], steps: [{ key: "d", goals: [defeat(DUMMY)] as never }] }),
  caseOf("c_fill", { enemies: [POST], steps: [{ key: "a", goals: S(1, "lips") }, { key: "b", goals: S(1, "key") }, { key: "z", goals: S(9, "boot") }] }),
  caseOf("c_last_fill", { enemies: [POST], steps: [{ key: "a", goals: S(1, "lips") }] }),
  caseOf("c_opt", {
    enemies: [POST],
    steps: [{ key: "a", goals: S(2, "key") }, { key: "z", goals: S(9, "boot") }],
    optional: { key: stepKey("o"), name: "o", goal: symbolsGoal(1, "key", "lips") as never, reward: [{ op: "setFlag", flag: flagId("cufflink") }] },
  }),
  caseOf("c_opt_close", {
    enemies: [POST],
    steps: [{ key: "a", goals: S(1, "lips") }],
    optional: { key: stepKey("o"), name: "o", goal: symbolsGoal(1, "key") as never, reward: [] },
  }),
  caseOf("c_rewrite", {
    enemies: [POST],
    scene: { name: "Rewriter", pattern: { actions: [{ id: "w" as never, name: "Wait", effect: [] }, { id: "r" as never, name: "Rewrite", effect: [rewriteTo("b", 2, "book")] }], opener: ["w" as never], then: { kind: "cycle", order: ["r" as never] }, swaps: [] } },
    steps: [{ key: "a", goals: S(1, "lips") }, { key: "b", goals: S(3, "lens") }, { key: "z", goals: S(9, "boot") }],
  }),
  caseOf("c_rival", {
    enemies: [ADVANCER, POST],
    steps: [{ key: "a", goals: S(3, "lips") }, { key: "b", goals: S(2, "key") }, { key: "z", goals: S(9, "boot") }],
    rival: { name: "r", meter: 2, advancedBy: [ADVANCER], result: [rewriteTo("b", 4, "book"), { op: "setFlag", flag: flagId("letter_burned") }] },
  }),
  caseOf("c_rival_other", {
    enemies: [ADVANCER],
    steps: [{ key: "a", goals: S(3, "lips") }],
    rival: { name: "r", meter: 1, advancedBy: [enemyId("butler")], result: [{ op: "setFlag", flag: flagId("letter_burned") }] },
  }),
];
const g = gameWith({ cases, cards });

const FILL = Array<string>(10).fill("v_none");
const deck = (...first: string[]) => [...first, ...FILL.slice(first.length)];

function endEvents(s: GameState, spend: number[], optionalFirst = false) {
  const r = act(g, s, spendAction(spend.map(cardUid), optionalFirst));
  return { state: r.state, ev: flatEvents(r.events) };
}

describe("rule 26: Hunch", () => {
  const run = (...hand: string[]) => endEvents(start(g, { case: "c_big", deck: deck(...hand) }), [1, 2]).ev.find((e) => e.e === "hunch")?.["wilds"] ?? 0;
  it("3 kinds give nothing, 4 kinds give 1 wild, 5 give 2", () => {
    expect(run("v_bl", "v_lips")).toBe(0);
    expect(run("v_bl", "v_lk")).toBe(1);
    expect(run("v_bl", "v_lk", "v_book")).toBe(1);
  });
  it("a Both card played this turn counts toward the kinds", () => {
    let s = start(g, { case: "c_big", deck: deck("v_both_bl", "v_lk", "v_book") });
    s = play(g, s, 1);
    expect(endEvents(s, [2, 3]).ev.find((e) => e.e === "hunch")?.["wilds"]).toBe(2);
  });
  it("a wild is never a kind of its own (rule 2)", () => {
    expect(run("v_bl", "v_wild")).toBe(0);
  });
  it("Little Black Book's books are wild, so they stop counting as a kind", () => {
    const s = start(g, { case: "c_big", deck: deck("v_bl", "v_kb"), relics: ["little_black_book"] });
    expect(endEvents(s, [1, 2]).ev.some((e) => e.e === "hunch")).toBe(false);
  });
});

describe("rule 27: placement finishes the most steps, then leaves the most progress on the step left current", () => {
  it("a key and a lens fill 'lens or key' then 'key', whichever order the cards are named", () => {
    const s = start(g, { case: "c_two", deck: deck("v_key", "v_lens") });
    expect(caseShape(endEvents(s, [1, 2]).state)).toEqual(["done", "done", "0/9"]);
    expect(caseShape(endEvents(s, [2, 1]).state)).toEqual(["done", "done", "0/9"]);
  });
  it("on a tie in steps, the most progress: key on step 1 leaves 2 lens on step 2", () => {
    const s = start(g, { case: "c_tie", deck: deck("v_key", "v_lens2") });
    expect(caseShape(endEvents(s, [1, 2]).state)).toEqual(["done", "2/3"]);
  });
  it("matches an independent brute-force placement over 400 random spends (rules 26-29 together)", () => {
    const SY: Sym[] = ["boot", "lens", "lips", "key", "book"];
    let x = 987654321;
    const rnd = (n: number) => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; };
    for (let t = 0; t < 400; t++) {
      const k = 1 + rnd(3);
      const steps: OStep[] = Array.from({ length: k }, () => {
        const a = SY[rnd(5)]!;
        const b = SY[rnd(5)]!;
        return { accepts: a === b ? [a] : [a, b], count: 1 + rnd(3), placed: 0 };
      });
      const hand: OSym[][] = Array.from({ length: 5 }, () => Array.from({ length: rnd(4) }, () => (rnd(12) === 0 ? "wild" : SY[rnd(5)]!)));
      const spend: number[] = [];
      const n = rnd(3);
      while (spend.length < n) { const i = 1 + rnd(5); if (!spend.includes(i)) spend.push(i); }
      const tc = hand.map((c, i) => sym(`r${t}_${i}`, ...c));
      const c = caseOf(`rc${t}`, { enemies: [POST], steps: steps.map((st, j) => ({ key: `s${j}`, goals: S(st.count, ...st.accepts) })) });
      const gt = gameWith({ cases: [c], cards: tc });
      const r = act(gt, start(gt, { case: `rc${t}`, deck: tc.map((d) => d.id) }), spendAction(spend.map(cardUid))).state;
      const e = r.screen.screen === "encounter" ? r.screen.enc : null;
      const got = e === null ? { filled: k, progress: 0 } : { filled: progressSteps(e.progress).filter((q) => q.filled).length, progress: progressSteps(e.progress).find((q) => !q.filled)?.placed ?? 0 };
      const want = endOfTurn(steps, spend.map((i) => hand[i - 1]!));
      expect({ t, ...got }).toEqual({ t, filled: want.filled, progress: want.progress });
    }
  });
});

// Ruling 16 (2026-12-04): "symbols are held only on a turn when no open step takes any symbol at all (the open beat has
// only its Defeat left). On any other turn a symbol no open step takes is lost, as before ruling 10."
describe("rule 28: symbols no open step takes are held for a later step only while the open beat has only a Defeat left, and lost otherwise", () => {
  it("a boot on a key step is lost though the step after it takes boot; a lens no step takes is lost", () => {
    const r = endEvents(start(g, { case: "c_key", deck: deck("v_boot", "v_key") }), [1, 2]);
    expect(caseShape(r.state)).toEqual(["1/3", "0/9"]);
    expect(r.ev.find((e) => e.e === "symbolsLost")).toMatchObject({ n: 1 });
    expect(enc(r.state).progress.held).toEqual({ symbols: [], wilds: 0 });
    const l = endEvents(start(g, { case: "c_key", deck: deck("v_lens", "v_key") }), [1, 2]);
    expect(l.ev.find((e) => e.e === "symbolsLost")).toMatchObject({ n: 1 });
    expect(enc(l.state).progress.held).toEqual({ symbols: [], wilds: 0 });
  });
  it("with only the Defeat open, a lens is held for the lens step after it", () => {
    const s = edit(start(g, { case: "c_defeat_mid", deck: deck("v_lens", "v_boot") }), (c) => {
      const a = progressSteps(enc(c).progress)[0]!;
      a.placed = 1;
      a.filled = true;
    });
    expect(caseShape(s)).toEqual(["done", "open", "0/2", "0/9"]);
    const r = endEvents(s, [1, 2]);
    expect(enc(r.state).progress.held).toEqual({ symbols: ["boot", "lens"], wilds: 0 });
    expect(r.ev.find((e) => e.e === "symbolsLost")).toBeUndefined();
  });
});

describe("rule 29: the Floor", () => {
  it("two spent cards that place nothing earn 1 wild, placed on the case", () => {
    expect(caseShape(endEvents(start(g, { case: "c_key", deck: deck("v_lens", "v_lips") }), [1, 2]).state)).toEqual(["1/3", "0/9"]);
  });
  it("two spent cards whose symbols a later step would take, with a symbol step open, are lost and earn the Floor (rule 28, ruling 16)", () => {
    const r = endEvents(start(g, { case: "c_key", deck: deck("v_boot", "v_lips") }), [1, 2]);
    expect(caseShape(r.state)).toEqual(["1/3", "0/9"]);
    expect(r.ev.some((e) => e.e === "floor")).toBe(true);
  });
  it("one spent card earns no Floor", () => {
    expect(caseShape(endEvents(start(g, { case: "c_key", deck: deck("v_lens") }), [1]).state)).toEqual(["0/3", "0/9"]);
  });
  it("one spent card and one Both card make two", () => {
    let s = start(g, { case: "c_key", deck: deck("v_both_lens", "v_lips") });
    s = play(g, s, 1);
    expect(caseShape(endEvents(s, [2]).state)).toEqual(["1/3", "0/9"]);
  });
  it("no Floor when a Fill already put something on a step this turn", () => {
    let s = start(g, { case: "c_key", deck: deck("v_fill1", "v_boot", "v_lips") });
    s = play(g, s, 1);
    expect(caseShape(endEvents(s, [2, 3]).state)).toEqual(["1/3", "0/9"]);
  });
  it("no Floor when one symbol of the spend went onto a step", () => {
    expect(caseShape(endEvents(start(g, { case: "c_key", deck: deck("v_boot", "v_key") }), [1, 2]).state)).toEqual(["1/3", "0/9"]);
  });
});

describe("rule 33: symbols left after a step fills move on, and stop at a step that is not a symbol step and does not fill at once", () => {
  it("lips fills step 1; the lens stops at the unfinished Defeat step and is lost, since the spend began on a symbol step (rule 28, ruling 16)", () => {
    const s = start(g, { case: "c_defeat_mid", deck: deck("v_lips", "v_lens") });
    const r = endEvents(s, [1, 2]);
    expect(caseShape(r.state)).toEqual(["done", "open", "0/2", "0/9"]);
    expect(enc(r.state).progress.held).toEqual({ symbols: [], wilds: 0 });
    expect(r.ev.find((e) => e.e === "symbolsLost")).toMatchObject({ n: 1 });
  });
  it("with the Defeat already true, it fills at once and the lens moves on to step 3 (rule 35)", () => {
    let s = start(g, { case: "c_defeat_mid", deck: deck("v_lips", "v_lens", "jab") });
    s = edit(s, (c) => { enc(c).player.energy = 3; });
    s = play(g, s, 3, 1);
    expect(caseShape(s)).toEqual(["0/1", "open", "0/2", "0/9"]);
    expect(caseShape(endEvents(s, [1, 2]).state)).toEqual(["done", "done", "1/2", "0/9"]);
  });
});

describe("rules 27 and 35 together: placement looks through a Defeat step that is already true", () => {
  it("lips and lens: lips takes step 1 so the lens can reach step 3 past the done Defeat step", () => {
    let s = start(g, { case: "c_pass", deck: deck("v_lips", "v_lens", "jab") });
    s = edit(s, (c) => { enc(c).player.energy = 3; });
    s = play(g, s, 3, 1);
    expect(caseShape(endEvents(s, [1, 2]).state)).toEqual(["done", "done", "done", "0/9"]);
  });
});

describe("rule 56: a changed intent replaces one action, and the pattern goes on as if it happened", () => {
  it("Bluff on Big Sal's opening Shakedown: turn 2 is still Call the Boys", () => {
    const sal = caseOf("c_sal", { enemies: ["big_sal" as never], steps: [{ key: "z", goals: S(9, "boot") }] });
    const gs = gameWith({ cases: [sal], cards });
    let s = start(gs, { case: "c_sal", deck: ["bluff", ...FILL.slice(1)] });
    s = play(gs, s, 1, 1);
    expect(enc(s).enemies[0]!.intent?.hesitate).toBe(true);
    s = end(gs, s, []);
    expect(s.run.hp).toBe(70);
    expect(enc(s).enemies[0]!.intent?.action).toBe("call_the_boys");
  });
});

describe("rule 34: progress stays", () => {
  it("1 of 3 keys stays across turns", () => {
    let s = start(g, { case: "c_key", deck: deck("v_key") });
    s = end(g, s, [1]);
    s = end(g, s, []);
    expect(caseShape(s)).toEqual(["1/3", "0/9"]);
  });
});

describe("rule 35: a Defeat step fills when its enemy is defeated", () => {
  it("killing the named enemy while its step is current fills it at once", () => {
    let s = start(g, { case: "c_defeat_mid", deck: ["v_lips", "v_none", "v_none", "v_none", "v_none", "jab", "v_none", "v_none", "v_none", "v_none"] });
    s = end(g, s, [1]);
    expect(caseShape(s)).toEqual(["done", "open", "0/2", "0/9"]);
    s = play(g, s, 6, 1);
    expect(caseShape(s)).toEqual(["done", "done", "0/2", "0/9"]);
  });
});

describe("rule 37: a two-way step fills when either way is complete", () => {
  it("by symbols", () => {
    expect(caseShape(endEvents(start(g, { case: "c_twoway", deck: deck("v_boot", "v_lk", "v_lips") }), [1, 2]).state)).toEqual(["2/3", "0/9"]);
    // boot, lips, boot fill it; lens and book are left, and 4 kinds make a Hunch wild: book + wild go on.
    const r = endEvents(edit(start(g, { case: "c_twoway", deck: deck("v_bl", "v_lb", "v_boot") }), (c) => { enc(c).encounterSpendDelta = 1; }), [1, 2, 3]);
    expect(caseShape(r.state)).toEqual(["done", "2/9"]);
  });
  it("by the Defeat way", () => {
    let s = start(g, { case: "c_twoway", deck: deck("jab") });
    s = play(g, s, 1, 1);
    expect(caseShape(s)).toEqual(["done", "0/9"]);
  });
});

describe("rule 38: Fill N puts N wilds on the case like spent symbols", () => {
  it("Fill 3 fills lips, then key, and the third wild goes on", () => {
    const s = play(g, start(g, { case: "c_fill", deck: deck("v_fill3") }), 1);
    expect(caseShape(s)).toEqual(["done", "done", "1/9"]);
  });
});

describe("rules 39 and 40: victory ends everything at once", () => {
  it("a kill that closes the case stops the rest of the card (no Block from its second part)", () => {
    let s = start(g, { case: "c_last_defeat", deck: deck("v_kill") });
    s = edit(s, (c) => { enc(c).enemies.splice(1, 1); });
    const r = act(g, s, { t: "play", card: cardUid(1), target: 1 as never });
    expect(r.state.run.lastEncounter?.result).toBe("victory");
    expect(flatEvents(r.events).some((e) => e.e === "block" && e["delta"] === 7)).toBe(false);
  });
  it("Bar Brawl stops at the hit that defeats the Dummy the last step names", () => {
    const r = act(g, start(g, { case: "c_last_defeat", deck: deck("bar_brawl") }), { t: "play", card: cardUid(1), target: null });
    // Each Dummy has 5 HP: 4 + 4 kills the first on the second pass, which fills Defeat the Dummy, so the second is never hit again.
    const hits = flatEvents(r.events).filter((e) => e.e === "hit");
    expect(hits.length).toBe(3);
    expect(r.state.run.lastEncounter?.result).toBe("victory");
  });
  it("a Fill that fills the last step wins at once", () => {
    const s = play(g, start(g, { case: "c_last_fill", deck: deck("v_fill1") }), 1);
    expect(s.run.lastEncounter?.result).toBe("victory");
    expect(s.run.lastEncounter?.turns).toBe(1);
  });
});

describe("rules 41-43: the optional step", () => {
  it("not chosen first, it gets nothing, and the case takes the key", () => {
    const r = endEvents(start(g, { case: "c_opt", deck: deck("v_key") }), [1], false);
    expect(caseShape(r.state)).toEqual(["1/2", "0/9"]);
    expect(enc(r.state).progress.optional?.placed).toBe(0);
  });
  it("chosen first, it takes what it can and the rest go to the case; its reward happens at once", () => {
    const r = endEvents(start(g, { case: "c_opt", deck: deck("v_key2", "v_key") }), [1, 2], true);
    expect(enc(r.state).progress.optional?.filled).toBe(true);
    expect(caseShape(r.state)).toEqual(["done", "0/9"]);
    expect(r.state.run.flags).toContain("cufflink");
  });
  it("chosen first with lips and keys, it takes the lips so the keys go to the case", () => {
    const r = endEvents(start(g, { case: "c_opt", deck: deck("v_key2", "v_lips") }), [1, 2], true);
    expect(enc(r.state).progress.optional?.filled).toBe(true);
    expect(caseShape(r.state)).toEqual(["done", "0/9"]);
  });
  it("it never has to be filled: the case closes with it empty", () => {
    const s = end(g, start(g, { case: "c_opt_close", deck: deck("v_lips") }), [1]);
    expect(s.run.lastEncounter?.result).toBe("victory");
  });
  it("the optional-first choice is offered only while the optional step is open", () => {
    const keys = (s: GameState) => legalActions(g, s).filter((a) => a.action.t === "endTurn" && parseSpendPayload(a.action.payload)!.optionalFirst).length;
    expect(keys(start(g, { case: "c_opt", deck: deck("v_key") }))).toBeGreaterThan(0);
    const filled = endEvents(start(g, { case: "c_opt", deck: deck("v_key", "v_none", "v_none", "v_none", "v_none", "v_key") }), [1], true).state;
    expect(enc(filled).progress.optional?.filled).toBe(true);
    expect(keys(filled)).toBe(0);
  });
});

describe("rules 44-45: Rewrite", () => {
  it("keeps the progress on the step, up to the new size", () => {
    let s = start(g, { case: "c_rewrite", deck: deck("v_lips", "v_lens", "v_lens2") });
    s = edit(s, (c) => { enc(c).encounterSpendDelta = 1; });
    // Turn 1: lips, then 1 lens... keep 3 lens for 'b'? Spend lips and lens: step b at 1/3.
    s = end(g, s, [1, 2]);
    expect(caseShape(s)).toEqual(["done", "1/3", "0/9"]);
    // Enemy turn 2 rewrites b to 2 of book, keeping 1.
    s = end(g, s, []);
    expect(progressSteps(enc(s).progress)[1]!.def.goals).toEqual(S(2, "book"));
    expect(caseShape(s)).toEqual(["done", "1/2", "0/9"]);
  });
  it("progress above the new size is cut to the new size", () => {
    let s = start(g, { case: "c_rewrite", deck: deck("v_lips", "v_lens2") });
    s = end(g, s, [1, 2]);
    expect(caseShape(s)).toEqual(["done", "2/3", "0/9"]);
    s = edit(s, (c) => { progressSteps(enc(c).progress)[1]!.placed = 2; });
    s = end(g, s, []);
    // 2 of book with 2 kept is complete, and a complete current step fills.
    expect(caseShape(s)).toEqual(["done", "done", "0/9"]);
  });
  it("a Rewrite aimed at a filled step does nothing", () => {
    let s = start(g, { case: "c_rewrite", deck: deck("v_lips", "v_lens2", "v_lens") });
    s = edit(s, (c) => { enc(c).encounterSpendDelta = 1; });
    s = end(g, s, [1, 2, 3]);
    expect(caseShape(s)).toEqual(["done", "done", "0/9"]);
    s = end(g, s, []);
    expect(progressSteps(enc(s).progress)[1]!.def.goals).toEqual(S(3, "lens"));
    expect(caseShape(s)).toEqual(["done", "done", "0/9"]);
  });
});

describe("rules 60-62: rivals", () => {
  it("the named enemy's Advance fills the meter; when full the result happens once and the encounter goes on", () => {
    let s = start(g, { case: "c_rival", deck: deck("v_key") });
    s = end(g, s, []);
    expect(enc(s).progress.meter).toMatchObject({ filled: 1, done: false });
    s = end(g, s, []);
    expect(enc(s).progress.meter).toMatchObject({ filled: 2, done: true });
    expect(s.run.flags).toContain("letter_burned");
    expect(progressSteps(enc(s).progress)[1]!.def.goals).toEqual(S(4, "book"));
    expect(s.screen.screen).toBe("encounter");
    s = edit(s, (c) => { c.run.flags = []; });
    s = end(g, s, []);
    expect(s.run.flags).not.toContain("letter_burned");
    expect(enc(s).progress.meter).toMatchObject({ filled: 2, done: true });
  });
  it("an Advance from an enemy the rival does not name fills nothing", () => {
    const s = end(g, start(g, { case: "c_rival_other", deck: deck() }), []);
    expect(enc(s).progress.meter).toMatchObject({ filled: 0, done: false });
  });
  it("a defeated enemy stops advancing", () => {
    let s = start(g, { case: "c_rival", deck: deck("haymaker", "haymaker") });
    s = edit(s, (c) => { enc(c).player.energy = 4; });
    s = play(g, s, 1, 1);
    s = play(g, s, 2, 1);
    expect(enc(s).enemies.map((e) => e.enemy)).toEqual(["verify_post"]);
    s = end(g, s, []);
    s = end(g, s, []);
    expect(enc(s).progress.meter).toMatchObject({ filled: 0 });
  });
});
