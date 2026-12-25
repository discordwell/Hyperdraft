// A card's face (mechanics/course/words.ts `faceWords`): the first thing it does, set large, and the rest of its words. As
// asked, 2026-12-23, after a stranger who could not read the cards.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import { cardText, faceWords } from "../mechanics/course/words.ts";

const t = courseTuning(game);

describe("a card's face", () => {

  // Regression (2026-12-24): Cairn Wall's face read as the Drystone Wall's does. The wiki's words said it is also a Cairn.
  it("says what the card counts as wherever its words in the wiki do, and no two cards of the game say the same", () => {
    const cards = Object.values(game.content.cards).flatMap((c) => ((data) => (data === null ? [] : [{ c, data }]))(cardData(game, c.id)));
    for (const tier of [0, 1, 2, 3, 4]) {
      const by = new Map<string, string[]>();
      for (const { c, data } of cards) {
        const { first, rest } = faceWords(c.name, data, tier, t);
        const said = [first, ...rest].join(" ");
        by.set(said, [...(by.get(said) ?? []), c.name]);
        const counts = /(?:Also a|Counts as) [^.]+\./g;
        expect(said.match(counts), `${c.name} at ${tier}`).toEqual(cardText(game, c, tier)!.match(counts));
      }
      expect([...by].filter(([, names]) => names.length > 1), `level ${tier}`).toEqual([]);
    }
  });
});
