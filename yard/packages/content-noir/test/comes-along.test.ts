// The last card you play before a case closes comes along to the next one (core Content.lastComesAlong): it is in your hand
// before you draw, costs nothing, and stays until you use it.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, createLog, finishEndedEncounters, observe, startEncounter } from "@yard/core";
import { damage, fill } from "../src/dsl.ts";
import { DUMMY, POST, attackCard, caseOf, edit, enc, end, gameWith, play, skill, start, sym, symbolsGoal } from "./verify/helpers.ts";

const KEY = sym("ca_key", "key");
const LENS = sym("ca_lens", "lens");
const DEAR = attackCard("ca_dear", ["boot"], [damage(9)], 2);
const FILLS = skill("ca_fill", ["lips"], [fill(1)], 1, ["exhaust"]);
const base = gameWith({
  cards: [KEY, LENS, DEAR, FILLS],
  cases: [
    caseOf("ca_one", { enemies: [DUMMY, POST], steps: [{ key: "one", goals: [symbolsGoal(1, "key")] as never }] }),
    caseOf("ca_two", { enemies: [POST], steps: [{ key: "two", goals: [symbolsGoal(9, "key")] as never }] }),
    { ...caseOf("ca_ten", { enemies: [POST], steps: [{ key: "ten", goals: [symbolsGoal(9, "key")] as never }] }), dealt: 6 },
  ],
});
const G = { ...base, content: { ...base.content, lastComesAlong: true as const } };
const without = { ...base, content: { ...base.content, lastComesAlong: undefined as never } };
/** 1 the key that closes the first case, 2 the dear one, 3 the one that fills; the rest are plain. */
const DECK = ["ca_key", "ca_dear", "ca_fill", ...Array<string>(9).fill("ca_lens")];
const first = (game = G): GameState => start(game, { case: "ca_one", deck: DECK });
const next = (s: GameState, id = "ca_two", game = G): GameState => {
  const state = edit(s, (x) => { (x as { screen: unknown }).screen = { screen: "board" }; });
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: caseId(id), soured: false, street: null });
  finishEndedEncounters(sim);
  return state;
};
const hand = (s: GameState): number[] => enc(s).piles.hand.map((h) => h.uid);
const seen = (s: GameState) => { const o = observe(G, s).screen; if (o.view !== "encounter") throw new Error(o.view); return o; };
const cost = (s: GameState, uid: number): number | null | undefined => seen(s).hand.find((c) => c.uid === uid)?.cost;

describe("the last card played comes along", () => {
  it("beside the cards you draw, for nothing, until you use it", () => {
    const closed = end(G, play(G, first(), 2, 1), [1]);
    expect(closed.run.along).toBe(2);
    let s = next(closed);
    expect([s.run.along, hand(s)[0], hand(s).length, cost(s, 2)]).toEqual([undefined, 2, 6, 0]);
    s = end(G, s);
    expect([hand(s).length, hand(s).includes(2), cost(s, 2)]).toEqual([6, true, 0]);
    s = play(G, s, 2, 1);
    expect([hand(s).includes(2), enc(s).player.energy]).toEqual([false, G.content.economy.energy]);
  });

  it("is the last one played, however long before the case closed, and never one laid on it", () => {
    let s = play(G, first(), 2, 1);
    s = end(G, s);
    const key = hand(s).includes(1) ? s : edit(s, (x) => { const p = enc(x).piles; p.unseen = p.unseen.filter((u) => u !== 1); p.discard = p.discard.filter((u) => u !== 1); p.hand.push({ uid: 1 as never, paired: false }); });
    expect(end(G, key, [1]).run.along).toBe(2);
    expect(end(G, first(), [1]).run.along).toBeUndefined();
  });

  it("the page is told which one it would be while the case is open, and which card of the hand is free", () => {
    const played = play(G, first(), 2, 1);
    expect([seen(first()).lastPlayed, seen(played).lastPlayed, observe(G, end(G, played, [1])).run.along]).toEqual([undefined, 2, 2]);
    expect(seen(next(end(G, played, [1]))).hand.map((c) => c.free)).toEqual([true, undefined, undefined, undefined, undefined, undefined]);
  });

  it("may be the one that closes the case itself, exhausted or not", () => {
    const s = play(G, first(), 3);
    expect([s.screen.screen === "encounter", s.run.along]).toEqual([false, 3]);
    expect(hand(next(s))[0]).toBe(3);
  });

  it("does not come when it has left the deck since, and comes upgraded when it was upgraded", () => {
    const closed = end(G, play(G, first(), 2, 1), [1]);
    expect(hand(next(edit(closed, (x) => { delete (x.run.deck as Record<number, unknown>)[2]; }))).length).toBe(5);
    const better = next(edit(closed, (x) => { (x.run.deck as Record<number, { tier: number }>)[2]!.tier = 1; }));
    expect([hand(better)[0], better.run.deck[2 as never]!.tier]).toEqual([2, 1]);
  });

  it("is one of the cards a case deals, where it deals only so many", () => {
    const closed = end(G, play(G, first(), 2, 1), [1]);
    const dealt = [1, 2, 3, 4, 5, 6].map((seed) => next(edit(closed, (x) => { (x.run as { seed: unknown }).seed = seed; }), "ca_ten"));
    for (const s of dealt) {
      const { piles, undealt } = enc(s);
      expect([hand(s)[0], hand(s).length + piles.unseen.length, undealt?.length, undealt?.includes(2 as never)]).toEqual([2, 6, 6, false]);
    }
  });

  it("no card comes in a game without the rule", () => {
    const s = next(end(without, play(without, first(without), 2, 1), [1]), "ca_two", without);
    expect([s.run.along, hand(s).length]).toEqual([undefined, 5]);
  });
});
