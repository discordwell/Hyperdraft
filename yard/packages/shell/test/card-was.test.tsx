// A card offered as what it would become (game.ts `CardFace.was`) marks what is new on it, and any other card marks
// nothing.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", text: "Deal 9 damage. Draw a card.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: true };
const drawn = (f: CardFace) => render(testStore().store, createElement(Card, { face: f, w: 152, h: 212 }));
const marked = (html: string) => [...html.matchAll(/<mark[^>]*>(.*?)<\/mark>/g)].map((m) => m[1]!.replace(/<[^>]*>/g, ""));

describe("a card against the card it was", () => {
  it("marks the words that are new and a cost that changed, and still says the whole of the card", () => {
    const html = drawn({ ...face, was: { text: "Deal 6 damage.", cost: 2 } });
    expect(marked(html)).toEqual(["9", "Draw a card."]);
    expect(html.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ")).toContain("Deal 9 damage. Draw a card.");
    expect(html).toContain("data-new");
  });

  // Regression (a card's upgrade page, 2026-12-24): the mark ended inside a term, and the term was drawn as plain words.
  it("marks a term that is new in part by its whole name, drawn as the term it is", () => {
    const tricks = { ...tiny, words: { ...tiny.words, keywords: { "Hand trick": "A trick with the board held." } } };
    const html = render(testStore({ game: tricks }).store, createElement(Card, { face: { ...face, text: "Two hand tricks. Gain 4.", was: { text: "One hand trick. Gain 4.", cost: 1 } }, w: 152, h: 212 }));
    expect(marked(html)).toEqual(["Two hand tricks."]);
    expect(html).toMatch(/<mark class="card-new">Two <[^>]*data-keyword[^>]*>hand tricks</);
  });
});
