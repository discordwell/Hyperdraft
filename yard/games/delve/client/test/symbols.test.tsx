// A card's symbol is what it does (A4 carry, 2026-12-19; ADDENDUM 10 item 3). The Mac's browser pass on A4 at
// 76f867abf saw Wall on Wall and Counting Stones wear the hit's mark as their picture, and neither hits: table.tsx
// `windowGlyph` ended on the hit's mark, so every card no earlier rule named wore it, 43 that hit nothing among them.
// Held here over the whole pool: a card wears the hit's mark only where, laid, it hits a foe.

import { Fragment, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { cardData } from "../../mechanics/course/data.ts";
import { pinnedOf, skins } from "../skin.tsx";
import { windowGlyph } from "../table.tsx";

describe("a card's symbol is what it does (ADDENDUM 10 item 3)", () => {
  // 2026-12-22: on a phone a laid card shows its sign alone. Crust of Bread and Clear the Rubble both wore the spike, and
  // Set Aside and Bright as Day a plain card.
  it("the eight cards of the hand wear eight signs, none a spike's, a light's or a plain card's", () => {
    const signs = (["grain", "gap", "clear", "aside", "wind", "salt", "crust", "noon"] as const).map((k) => windowGlyph(cardData(game, kindId(k))));
    expect(new Set(signs).size, signs.join(" ")).toBe(8);
    for (const other of ["spike", "lamp", "card"]) expect(signs).not.toContain(other);
  });

  // 2026-12-23, off a film: a card's tier is the notches of its frame, one each, in the tier's own metal.
  it("its frame has a notch for each tier it fires at, none for wood, and a number past five", () => {
    const of = (tier: number): string => renderToStaticMarkup(createElement(Fragment, null, skins.skins[0]!.card!.pinned!(pinnedOf(tier), 157)));
    for (const tier of [1, 2, 3, 4, 5]) expect([of(tier).split("<path").length - 2, of(tier).includes("<text")], `level ${tier}`).toEqual([tier, false]);
    expect(of(2)).toContain("var(--game-metal-bluesilver)");
    expect(of(0)).not.toContain("<svg");
    expect(of(7)).toContain(">7</text>");
  });
});
