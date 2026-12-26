// The case of a fight, played as a player plays it: a game of the probe's with a case and cards of the test's own, one press on END TURN, and what then stands
// on the steps. Where each symbol may lie at all is in place.test.ts.

import { expect, test } from "vitest";
import type { CaseStepDef, Effect, EncounterState, Game, GameState, OptionalStepDef, Sym, SymbolsGoal, Tuning } from "@yard/core";
import { cardId, legalActions, newRun, seed, spendAction, step, stepKey } from "@yard/core";
import { probe1 } from "../../content-probe/src/index.ts";

const sym = (count: number, ...accepts: [Sym, ...Sym[]]): SymbolsGoal => ({ goal: "symbols", accepts, count });
const does = (key: string, goal: SymbolsGoal): CaseStepDef => ({ key: stepKey(key), name: key, goals: [goal], onFill: [], startProgress: [], at: 0.2, pose: "boot" });
type Of = { readonly beats: readonly (readonly CaseStepDef[])[]; readonly hand: readonly (readonly Sym[])[]; readonly optional?: OptionalStepDef; readonly limit?: number; readonly effect?: Effect; readonly floor?: Tuning["floor"] };

/** The first turn of a fight about this case, with a hand of cards that show these symbols. */
function fight({ beats, hand, optional, limit = 2, effect = [], floor = { minSpent: 2, wilds: 1 } }: Of): { readonly game: Game; readonly state: GameState } {
  const { content } = probe1, [open] = content.acts[0]!.coldOpens, face = { cost: 0, keywords: [], effect };
  const cards = hand.map((symbols, i) => ({ id: cardId(`t${i}`), name: `T${i}`, rarity: "common", archetype: "neutral", type: "skill", symbols, base: face, upgraded: face }));
  const game = {
    ...probe1,
    content: {
      ...content, cards: { ...content.cards, ...Object.fromEntries(cards.map((c) => [c.id, c])) }, starterDeck: cards.map((c) => c.id),
      tuning: { ...content.tuning, spendLimit: limit, hunch: { threshold: 4, wilds: 1, allFive: 2 }, floor },
      cases: { ...content.cases, [open!]: { ...content.cases[open!]!, beats: beats.map((steps) => ({ steps })), optional: optional ?? null } },
    },
  } as unknown as Game;
  return { game, state: newRun(game, { seed: seed(1), difficulty: "regular" }) };
}
const encOf = ({ screen }: GameState): EncounterState => { if (screen.screen !== "encounter") throw new Error("the fight is over"); return screen.enc; };
/** The turn ended with these cards of the hand, each put on the step that is named with it. */
function ends({ game, state }: ReturnType<typeof fight>, ...put: readonly (string | readonly [string, string])[]): GameState {
  const uid = (name: string) => encOf(state).piles.hand.find((h) => state.run.deck[h.uid]!.card === cardId(name))!.uid, sent = Object.fromEntries(put.flatMap((x) => (typeof x === "string" ? [] : [[uid(x[0]), stepKey(x[1])]])));
  const r = step(game, state, spendAction(put.map((x) => uid(typeof x === "string" ? x : x[0])), false, sent));
  if (!r.ok) throw new Error("refused");
  return r.state;
}
const on = (s: GameState): Readonly<Record<string, number>> => Object.fromEntries(encOf(s).progress.beats.flatMap((b) => b.steps.map((x) => [x.key, x.placed])));

// Ruling 11 (2026-12-04): "Every fight can end, with no clock ... the spend limit is never below 1 and one spend always makes progress".
test("every fight can end, whatever the cards show and however few may be spent", () => {
  for (const limit of [1, 2]) {
    const { game, state } = fight({ beats: [[does("a", sym(2, "lens"))], [does("b", sym(1, "key"))]], hand: [["boot"], ["boot"], ["boot"], ["boot"], ["boot"]], limit });
    let s: GameState = { ...state, run: { ...state.run, hp: 999, maxHp: 999 } };
    for (let turn = 0; turn < 3; turn++) {
      const r = step(game, s, spendAction(encOf(s).piles.hand.slice(0, limit).map((h) => h.uid)));
      if (!r.ok) throw new Error("refused");
      s = r.state;
    }
    expect(s.screen.screen, `${limit} a turn`).not.toBe("encounter");
  }
});

// A player, 2026-12-23 (The Mayor's Special): two cards let go on the train made a wild, and it went to the book, the step the Mayor was about to strike.
test("the wild two cards make goes to the step they were both put on, as long as it has room", () => {
  const placed = (n: number, ...put: Parameters<typeof ends>[1][]) => on(ends(fight({ beats: [[does("book", sym(4, "book", "lens")), does("train", sym(n, "key", "boot"))]], hand: [["boot", "lens"], ["key", "lips"]] }), ...put));
  expect(placed(6, ["t0", "train"], ["t1", "train"])).toEqual({ book: 1, train: 3 });
  expect(placed(6, "t0", "t1")).toEqual({ book: 2, train: 2 });
  expect(placed(2, ["t0", "train"], ["t1", "train"])).toEqual({ book: 2, train: 2 });
});

const cufflink = (reward: Effect): OptionalStepDef => ({ key: stepKey("cufflink"), name: "Pocket the cufflink", goal: { goal: "symbols", accepts: ["key"], count: 1 }, reward });
// A fresh player (2026-12-22) lost the optional step's pay twice in one run to a pitch that closed the case.
test("a spend that closes the case puts what it has no use for on the optional step before it closes", () => {
  const before = fight({ beats: [[does("desk", sym(1, "boot"))]], hand: [["boot"], ["key"]], optional: cufflink([{ op: "reward", grant: { grant: "gold", amount: 7 } }]) }), plain = fight({ beats: [[does("desk", sym(1, "boot"))]], hand: [["boot"], ["key"]] });
  expect(ends(before, "t0", "t1").run.gold - ends(plain, "t0", "t1").run.gold).toBe(7);
});
// Random fights, 2026-12-22 (Taken for a Ride): the wheel's crash rewrote the very step the rest of the spend was about to close, and a symbol went onto a step already done.
test("a step that the optional step has rewritten takes the rest anew", () => {
  const wheel = cufflink([{ op: "rewriteStep", step: { step: "key", key: stepKey("desk") }, to: { name: "The brake", goals: [sym(2, "lens")], onFill: [], startProgress: [] } }]);
  expect(on(ends(fight({ beats: [[does("desk", sym(1, "boot"))]], hand: [["boot"], ["key"]], optional: wheel, floor: null }), "t0", "t1"))).toEqual({ desk: 0 });
});

// The owner, 2026-12-04 (BRIEF 5.3): "You refuse to drink any more once you've hit ten."
test("at ten no card that drinks can be played, and any other can", () => {
  const plays = (drunk: number, effect: Effect): boolean => {
    const { game, state } = fight({ beats: [[does("a", sym(1, "lens"))]], hand: [["boot"]], effect });
    encOf(state).player.drunk = drunk;
    return legalActions(game, state).some((l) => l.action.t === "play");
  };
  expect([plays(9, [{ op: "drink", n: 2 }]), plays(10, [{ op: "drink", n: 1 }]), plays(10, [{ op: "block", amount: 1 }])]).toEqual([true, false, true]);
});
