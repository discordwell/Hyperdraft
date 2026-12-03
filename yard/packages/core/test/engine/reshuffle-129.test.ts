// Rule 129 at rule 19's reshuffle: "a choice you make never changes how an
// unrelated roll falls". The order you play your cards in decides the order
// they reach the discard pile, so it must not decide the order the reshuffle
// deals them. Unit: drink, scry and pairs (U4). Review finding R3.

import { describe, expect, it } from "vitest";
import type { CardUid, RunState } from "../../src/index.ts";
import { seed } from "../../src/ids.ts";
import { shuffleDiscardIntoDraw } from "../../src/engine/zones.ts";
import { C, sim } from "./harness.ts";

const deck = [C.jab, C.duck, C.jab, C.duck, C.jab, C.duck];

/** The draw pile rule 19 makes from this discard pile, on run seed `s` (the encounter key is the same for every call). */
function reshuffled(s: number, discard: readonly number[]): CardUid[] {
  const es = sim({ deck, discard });
  (es.run as { seed: RunState["seed"] }).seed = seed(s);
  shuffleDiscardIntoDraw(es);
  return [...es.enc.piles.unseen];
}

describe("rule 19's reshuffle under rule 129", () => {
  // R3: zones.ts passes piles.discard to rollShuffle in the order the cards
  // were played and spent, so the same key deals the same cards differently.
  it.fails("R3: the same cards reach the discard pile in two orders, and the same key deals them in the same order", () => {
    const orders = [
      [1, 2, 3, 4, 5, 6],
      [2, 1, 3, 4, 5, 6],
      [6, 5, 4, 3, 2, 1],
    ];
    for (let s = 1; s <= 20; s++) {
      const dealt = orders.map((d) => reshuffled(s, d));
      expect(dealt[1], `seed ${s}`).toEqual(dealt[0]);
      expect(dealt[2], `seed ${s}`).toEqual(dealt[0]);
    }
  });

  it("the deal is still a shuffle: different seeds deal the same discard pile in different orders", () => {
    const deals = new Set(Array.from({ length: 20 }, (_, i) => reshuffled(i + 1, [1, 2, 3, 4, 5, 6]).join(",")));
    expect(deals.size).toBeGreaterThan(10);
  });
});
