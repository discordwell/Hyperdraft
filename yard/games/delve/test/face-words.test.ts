// A card's face (mechanics/course/words.ts `faceWords`): the first thing it does, set large, and the rest of its words. As
// asked, 2026-12-23, after a stranger who could not read the cards.

import { describe, expect, it } from "vitest";
import { game } from "../content/index.ts";
import { cardData } from "../mechanics/course/data.ts";
import { KINDS, kindId } from "../mechanics/course/kinds.ts";
import type { KindKey } from "../mechanics/course/kinds.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import type { CountsNow } from "../mechanics/course/words.ts";
import { cardText, faceWords } from "../mechanics/course/words.ts";

const t = courseTuning(game);
const face = (key: KindKey, now?: CountsNow): readonly string[] => ((f) => [f.first, ...f.rest])(faceWords(KINDS[key].name, cardData(game, kindId(key))!, 1, t, 1, now));

describe("a card's face", () => {
  it("opens on its hit, though something else comes before the hit lands", () => {
    expect(face("landslide")).toEqual(["Hit 10", "every foe with one Cairn, 3 times with two.", "The Cairns fall."]);
    expect(face("peg")).toEqual(["Hit 5", "plus the front foe's Rise, which you take."]);
    expect(face("breakguard")).toEqual(["Hit 5", "The front foe loses its Guard first."]);
    expect(face("sap")).toEqual(["Hit 5", "per Undermined, after giving 2 more."]);
    expect(face("shatter")).toEqual(["Hit 3", "per Crack.", "The foe loses them."]);
    expect(face("paydirt")).toEqual(["Hit 25", "every foe.", "Costs 2 ore from your pack."]);
  });

  it("with its count as it stands, says whom it is on and then what each gives, not two numbers in a row", () => {
    expect(face("flaws")).toEqual(["5 Cracks", "every foe per light."]);
    expect(face("flaws", { light: 2 })).toEqual(["10 Cracks", "every foe, 5 per light."]);
    expect(face("penin", { wall: 2 })).toEqual(["2 Blinded", "every foe, 1 per wall."]);
    expect(face("ineyes", { light: 3 })[0]).toBe("Hit 15");
  });

  // Regression (2026-12-24): Through-Stone's face read as the Drystone Wall's does. The wiki's words said it is also a Cairn.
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
