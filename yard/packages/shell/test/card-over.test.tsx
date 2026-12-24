// A game's mark over a card's picture (game.ts `CardSlots.over`): one place on every face, told how much room it has.
// Regression (the Beast, 2026-12-23): its noise stood beside one card's name and over the next one's picture.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import type { CardFace, CardSlots } from "../src/game.ts";
import { boxOf } from "../src/layout/screens.ts";
import { SAYS } from "../src/page.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", text: "Deal 9 damage.", kind: "attack", rarity: "common", art: null, glyph: "hit", cost: null, upgraded: false };
const rooms: (number | null)[] = [];
const skin = { ...tiny.skin.skins[0]!, card: { over: (_: CardFace, room: number | null) => (rooms.push(room), room !== null && room < 30 ? null : createElement("b", null, "loud")), kind: "none" as const } };
const { store } = testStore({ game: { ...tiny, skin: { skins: [skin], pick: () => skin } } });
const drawn = (w: number, h: number, more: Partial<CardFace> = {}, spine = false): string => {
  rooms.length = 0;
  return render(store, createElement(Card, { face: { ...face, ...more }, w, h, spine }));
};
const [bar, picture] = [(x: string) => x.split('class="card-window"')[0]!, (x: string) => x.split('class="card-window"')[1]!.split('class="card-text"')[0]!];

describe("a game's mark over a card's picture", () => {
  it("stands in the picture and not by the name, whatever the name", () => {
    for (const title of ["Beam", "Everybody Back In Again"]) {
      const html = drawn(152, 212, { title });
      expect([bar(html).includes("loud"), picture(html).includes("loud")], title).toEqual([false, true]);
    }
  });

  it("is told the picture's height, and is left out where the game says it has no room", () => {
    expect(picture(drawn(152, 212))).toContain("loud");
    expect(rooms[0]).toBeGreaterThan(30);
    expect(picture(drawn(60, 90))).not.toContain("card-over");
    expect(rooms[0]).toBeLessThan(30);
  });

  it("shares the picture's row with a sign, which keeps clear of it, and lies over a painting", () => {
    expect(picture(drawn(152, 212))).toMatch(/^ data-over="sign"/);
    expect(picture(drawn(152, 212, { art: "beam" }))).toMatch(/^ data-over="picture"/);
  });

  it("takes the cost's place on a spine", () => {
    const html = drawn(152, 212, {}, true);
    expect(rooms).toContain(null);
    expect([bar(html).includes("loud"), picture(html).includes("loud")]).toEqual([true, false]);
  });

  const reads = (f: CardFace) => ({ name: 14, words: 14, text: f.text.replace(" Loud 2.", "") });
  const wordsOf = (card: CardSlots, phone: boolean): string => {
    const own = { ...tiny.skin.skins[0]!, card };
    const { store: said } = testStore({ game: { ...tiny, skin: { skins: [own], pick: () => own } } });
    const r = boxOf(phone ? { w: 844, h: 390 } : { w: 1440, h: 900 }, ["desk", "phone"]);
    if (!r.ok) throw new Error("no box");
    const html = render(said, createElement(BoxContext.Provider, { value: r.box }, createElement(Card, { face: { ...face, text: "Deal 9 damage. Loud 2." }, w: 152, h: 212 })));
    // A number a sentence stops on stays on the line of the word before it (keywords.ts `STOPS_ON`).
    return html.split('class="card-text"')[1]!.replaceAll("\u00a0", " ");
  };

  it("may say what the face's words leave out, on a phone too", () => {
    for (const phone of [false, true]) expect(wordsOf({ ...skin.card, reads }, phone)).toMatch(/>Deal 9 damage\.</);
  });

  it("leaves a phone's words whole where the game has no mark to say them", () => {
    expect(wordsOf({ reads }, true)).toContain("Loud\u00a02.");
  });

  // Regression (2026-12-23): a card with no cost to carry it dropped what its press says it does.
  it("leaves what a card's press does said on the card, whether or not it wears a mark", () => {
    for (const [w, h] of [[152, 212], [60, 90]] as const) expect(render(store, createElement(Card, { face, w, h, says: { what: SAYS[0], of: "1", n: null, on: ["take"] } }))).toMatch(/data-says/);
  });

  it("leaves the kind's word off every face where the game asks for none", () => {
    expect(drawn(152, 212)).not.toContain("display card-kind");
  });
});
