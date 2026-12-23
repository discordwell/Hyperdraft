// A game's mark over a card's picture (game.ts `CardSlots.over`): one place on every face, told how much room it has.
// Regression (the Beast, 2026-12-23): its noise stood beside one card's name and over the next one's picture.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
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

  it("may say what the face's words leave out", () => {
    const shorter = { ...skin, card: { ...skin.card, reads: (f: CardFace) => ({ name: 14, words: 14, text: f.text.replace(" Loud 2.", "") }) } };
    const { store: said } = testStore({ game: { ...tiny, skin: { skins: [shorter], pick: () => shorter } } });
    const html = render(said, createElement(Card, { face: { ...face, text: "Deal 9 damage. Loud 2." }, w: 152, h: 212 }));
    expect(html.split('class="card-text"')[1]).toMatch(/>Deal 9 damage\.</);
    expect(picture(html)).toContain("loud");
  });

  it("leaves the kind's word off every face where the game asks for none", () => {
    expect(drawn(152, 212)).not.toContain("display card-kind");
  });
});
