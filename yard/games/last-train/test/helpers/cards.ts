// What a build's test says of its cards (test/cards/): the sentence each side reads as, and what the card grows with. The
// sentences are written with # for every number: the numbers are the row's own, and tuning one is no change of what the
// card says.
//
//   describe("the Works' cards", () => {
//     theCards(WORKS_CARDS, {
//       flywheel: { says: "Play: Deal # damage, and # more for each repeat this turn. Couple: …", grows: [SCALE_COUNTS.repeats] },
//     });
//     it("Flywheel, played after two repeats, hits for 12", …);   // each new card: a test a side that plays it
//   });
//
// A test that plays a card makes its fight with `own-cards.ts`, or on the pack's own cards with `train-fixture.ts`, and
// holds the page to what happens with `ahead.ts`: `playsAsSaid` plays the card, `endsAsSaid` ends the turn.

import { expect, it } from "vitest";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { card } from "../../content/keys.ts";
import type { CardRows } from "../../mechanics/train/cards.ts";
import { trainScales } from "../../mechanics/train/scales.ts";
import type { ScaleCount } from "../../mechanics/types.ts";

/** A card as its build's test writes it. `plus`: its words upgraded, where they differ by more than a number. `grows`: what it grows with, in `SCALE_COUNTS`' order; nothing where it does not say. */
export type CardSays = { readonly says: string; readonly plus?: string; readonly grows?: readonly ScaleCount[] };

/** A sentence with every number of it as #. */
export const hashed = (s: string): string => s.replace(/\d+/g, "#");

/** What a card of the pack says at a tier, as every screen reads it. */
export const wordsOf = (k: CardKey, tier: 0 | 1): string => cardTextAt({ game, combat: null }, game.content.cards[card(k)]!, tier);

/** The tests of a build's words: the table has every card of the build's rows and no other, and each says its sentences and grows with what it says. */
export function theCards(rows: CardRows, says: Readonly<Record<string, CardSays>>): void {
  it("has every card of the build in its table, and no other", () => {
    expect(Object.keys(says).sort()).toEqual(Object.keys(rows).sort());
  });

  it("says each card's two sides, and what its upgrade changes past its numbers", () => {
    for (const [k, want] of Object.entries(says)) {
      const [base, plus] = [hashed(wordsOf(k as CardKey, 0)), hashed(wordsOf(k as CardKey, 1))];
      expect({ [k]: base, plus: plus === base ? undefined : plus }).toEqual({ [k]: want.says, plus: want.plus });
    }
  });

  it("names what each card grows with, and nothing for one that does not", () => {
    for (const [k, want] of Object.entries(says)) expect([k, trainScales(game, game.content.cards[card(k as CardKey)]!)]).toEqual([k, want.grows ?? []]);
  });
}
