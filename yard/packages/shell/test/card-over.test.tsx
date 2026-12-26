// A game's mark over a card's picture (game.ts `CardSlots.over`): one place on every face, told how much room it has.
// Regression (the Beast, 2026-12-23): its noise stood beside one card's name and over the next one's picture.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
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

  // Regression (2026-12-23): a card with no cost to carry it dropped what its press says it does.
  it("leaves what a card's press does said on the card, whether or not it wears a mark", () => {
    for (const [w, h] of [[152, 212], [60, 90]] as const) expect(render(store, createElement(Card, { face, w, h, says: { what: SAYS[0], of: "1", n: null, on: ["take"] } }))).toMatch(/data-says/);
  });
});
