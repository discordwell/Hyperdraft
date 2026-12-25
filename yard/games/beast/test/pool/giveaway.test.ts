// P-giveaway's tests (A3 r1, 2026-12-17; the run's results/A3/r1/p1/contract.md): the Giveaway's cards at the
// skeleton's shape, each of its words played and said, the used-up count, its trophies' rules and words, and the
// route's spike (synthesis 5.9, 6, 7, 8.1, 9.7 and 9.8). A word is played on the fake room where the cage's rules alone
// decide it, and in a fixture fight where core's give-away or its piles do.

import { describe, expect, it } from "vitest";
import type { CardUid, GameState } from "../../../../packages/core/src/index.ts";
import { cardId } from "../../../../packages/core/src/index.ts";
import { PREFIX } from "../../mechanics/cage/cards.ts";
import type { CardInfo } from "../../mechanics/types.ts";
import { edit, fightOf, frightOf, inHand, play, read, thingAt, toHand } from "../helpers/cage-fixture.ts";
import type { Entry } from "../helpers/cage-fixture.ts";

/** The card a port is made for, used up or not. */
const card = (usedUp: boolean): CardInfo => ({ uid: 99, kind: "x", usedUp, aimed: false });

// ---- in a fight of the fixture: core's give-away, its piles and the fight's close --------------------------------

/** A fight with these cards in hand, the rest of the deck where it was dealt. */
function dealt(fight: string, deck: readonly Entry[], hand: readonly string[], trophies: Parameters<typeof fightOf>[2] = {}): GameState {
  const s = fightOf(fight, deck, trophies);
  return edit(s, (es) => {
    const p = es.enc.piles;
    // Back to the draw pile first, then the named cards to the hand, one uid each.
    for (const h of [...p.hand]) {
      p.hand = p.hand.filter((x) => x.uid !== h.uid);
      p.unseen.push(h.uid);
    }
    const taken = new Set<number>();
    for (const k of hand) {
      const uid = (Object.keys(s.run.deck).map(Number) as CardUid[]).find((u) => s.run.deck[u]!.card === cardId(`${PREFIX}${k}`) && !taken.has(u))!;
      taken.add(uid);
      toHand(es, uid);
    }
  });
}

const surprises = (n: number): Entry[] => Array.from({ length: n }, () => "surprise" as const);
const usedPile = (s: GameState): number => read(s).enc.piles.exhausted.length;

describe("P-giveaway in a fixture fight", () => {

  // Synthesis 9.7 (LN153): a give-away of the cage's never takes a kept card. Regression: the port's `useUpHand` took
  // each card out of the hand as a card being played (core `removeFromHand`), which core refuses while Empty the
  // Warehouse itself resolves, so the card could not be played.
  it("Empty the Warehouse uses up the hand but its kept cards, then frightens every loose thing 5 for each card used up", () => {
    let s = dealt("eyes_alone", ["warehouse", "duck", "put_up_bars", ...surprises(7)], ["warehouse", "duck", "put_up_bars", "surprise", "surprise"]);
    const eyes = thingAt(s, 0);
    s = play(s, inHand(s, "warehouse")[0]!).state;
    const hand = read(s).enc.piles.hand.map((h) => s.run.deck[h.uid]!.card.slice(PREFIX.length));
    expect(hand.sort()).toEqual(["duck", "put_up_bars"]);
    // Two Surprise! used up before it reads; itself after. Its Loud 3 lands too.
    expect([usedPile(s), frightOf(s, eyes)]).toEqual([3, 5 * 2 + 3]);
  });
});
