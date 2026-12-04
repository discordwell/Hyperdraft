// Rule 129 at rule 19's reshuffle and rule 95's first shuffle: "a choice you
// make never changes how an unrelated roll falls". The order you play your
// cards in decides the order they reach the discard pile, so it must not
// decide the order the reshuffle deals them; and a card more or fewer in the
// pile (one you exhausted, one you gained) must not move the others. Unit:
// drink, scry and pairs (U4). Review finding R3.

import { describe, expect, it } from "vitest";
import type { CardUid, RunState } from "../../src/index.ts";
import { cardUid, seed } from "../../src/ids.ts";
import { encounterKey, rngKeys } from "../../src/rng-keys.ts";
import { rollShuffle } from "../../src/rng.ts";
import { shuffleDiscardIntoDraw } from "../../src/engine/zones.ts";
import { C, K, runState, sim } from "./harness.ts";

const deck = [C.jab, C.duck, C.jab, C.duck, C.jab, C.duck, C.jab, C.duck];

/** The draw pile rule 19 makes from this discard pile, on run seed `s` (the encounter key is the same for every call). */
function reshuffled(s: number, discard: readonly number[]): CardUid[] {
  const es = sim({ deck, discard });
  (es.run as { seed: RunState["seed"] }).seed = seed(s);
  shuffleDiscardIntoDraw(es);
  return [...es.enc.piles.unseen];
}

/** Every order of a short list. */
function orders(xs: readonly number[]): number[][] {
  if (xs.length <= 1) return [[...xs]];
  return xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((rest) => [x, ...rest]));
}

describe("rule 19's reshuffle under rule 129", () => {
  it("R3: the same cards reach the discard pile in any order, and the same key deals them in the same order", () => {
    const pile = [1, 2, 3, 4, 5];
    for (let s = 1; s <= 20; s++) {
      const first = reshuffled(s, pile);
      for (const order of orders(pile)) expect(reshuffled(s, order), `seed ${s}, discarded as ${order.join(",")}`).toEqual(first);
    }
  });

  it("R3: a card more or fewer in the discard pile moves no other card's place among the rest", () => {
    const pile = [1, 2, 3, 4, 5, 6, 7, 8];
    for (let s = 1; s <= 20; s++) {
      const all = reshuffled(s, pile);
      for (const gone of pile) {
        const rest = all.filter((u) => u !== cardUid(gone));
        expect(reshuffled(s, pile.filter((u) => u !== gone)), `seed ${s}, card ${gone} exhausted`).toEqual(rest);
      }
    }
  });

  it("rule 95's first shuffle reads the deck the same way: a card more or fewer moves no other", () => {
    const key = rngKeys.shuffle(encounterKey(K.plain, null), 1);
    const uids = [1, 2, 3, 4, 5, 6, 7, 8].map(cardUid);
    for (let s = 1; s <= 20; s++) {
      const run = { ...runState({ deck }), seed: seed(s) };
      const all = rollShuffle(run, key, uids);
      expect(rollShuffle(run, key, [...uids].reverse())).toEqual(all);
      for (const gone of uids) expect(rollShuffle(run, key, uids.filter((u) => u !== gone))).toEqual(all.filter((u) => u !== gone));
    }
  });

  it("the deal is still a shuffle: different seeds deal the same discard pile in different orders, each card in each place about as often", () => {
    const deals = new Set(Array.from({ length: 20 }, (_, i) => reshuffled(i + 1, [1, 2, 3, 4, 5, 6]).join(",")));
    expect(deals.size).toBeGreaterThan(10);
    const key = rngKeys.shuffle(encounterKey(K.plain, null), 2);
    const uids = [1, 2, 3, 4].map(cardUid);
    const first = new Map<CardUid, number>();
    const runs = 4000;
    for (let s = 1; s <= runs; s++) {
      const top = rollShuffle({ ...runState({ deck }), seed: seed(s) }, key, uids)[0]!;
      first.set(top, (first.get(top) ?? 0) + 1);
    }
    // 1000 expected each; 4.5 standard deviations is about 125.
    for (const u of uids) expect(Math.abs((first.get(u) ?? 0) - runs / uids.length), `card ${u} on top`).toBeLessThan(125);
  });

  it("a forced order is still honoured as given", () => {
    const key = rngKeys.shuffle(encounterKey(K.plain, null), 1);
    const run = { ...runState(), forced: { [key]: { forced: "order" as const, uids: [3, 1, 2].map(cardUid) } } };
    expect(rollShuffle(run, key, [1, 2, 3].map(cardUid))).toEqual([3, 1, 2]);
  });
});
