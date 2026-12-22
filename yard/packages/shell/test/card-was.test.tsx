// A card offered as what it would become (game.ts `CardFace.was`) marks what is new on it, and any other card marks
// nothing.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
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

  it("marks nothing where nothing changed, or on a card that was never another", () => {
    for (const f of [face, { ...face, was: { text: face.text, cost: 1 } }]) {
      expect(marked(drawn(f))).toEqual([]);
      expect(drawn(f)).not.toContain("data-new");
    }
  });
});
