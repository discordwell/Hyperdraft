// A face that says what it does in words (game.ts `CardFace.first`; 2026-12-23): the first thing the largest, its rest a
// sentence a line, and the height of the face shared between the words and the picture.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", first: "Hit 9", text: "every foe.\nDraw a card.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };
const drawn = (f: CardFace) => render(testStore().store, createElement(Card, { face: f, w: 152, h: 212 }));
const plain = (html: string) => html.replace(/<[^>]*>/g, "");

describe("a face of words", () => {
  it("says its first thing apart, its number apart from the verb, and each sentence after it", () => {
    const html = drawn(face);
    expect(plain(/<span class="card-first"[^>]*>.*?<\/span><\/span>/.exec(html)?.[0] ?? "")).toContain("Hit 9");
    expect(html).toMatch(/<span data-n="">9<\/span>/);
    expect(html.match(/data-card-line=""/g)).toHaveLength(2);
    expect(plain(html)).toContain("every foe.");
  });
});

