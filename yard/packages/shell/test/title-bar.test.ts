// A card face's title bar: one alignment for every title whatever its line count (ask T7-title-align: a hand mixed a
// one-line title flush left with a two-line one centred by the button round the card), and the room a game's own
// rarity mark takes kept free at its right end (ask T7-rarity-pin: a tag pinned at a narrow face's top right stood over
// the end of "A Prize Nobody Asked For").

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace, CardSlots } from "../src/game.ts";
import { Card, titleRoom } from "../src/ui/card/Card.tsx";
import { nameBox, nameSteps } from "../src/ui/card/name.ts";
import { rarityCornerRoom } from "../src/ui/card/rarity.tsx";
import { render, testStore } from "./helpers.ts";

const FACE: CardFace = { uid: 1, title: "A Prize Nobody Asked For", text: "Gain 3.", kind: "Skill", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false };

describe("a card's title bar", () => {
  it("sets every title on one alignment, at every step it is tried at", () => {
    for (const narrow of [true, false]) for (const step of nameSteps(narrow, true)) expect(nameBox(step).textAlign, `${step.px} ${step.wrap}`).toBe("left");
  });

  it("keeps the room a game's rarity mark takes, and the shell's corner's where the game gives none", () => {
    const tag: CardSlots = { rarity: () => null, rarityRoom: () => 26 };
    expect(titleRoom(FACE, 120, tag)).toBe(26);
    expect(titleRoom({ ...FACE, rarity: "rare" }, 120, undefined)).toBe(rarityCornerRoom("rare", 120));
    expect(titleRoom(FACE, 120, undefined)).toBe(0);
  });

  // Regression (a game's shop, 2026-12-24): on a card three places wide the corner grew with the width, to a third of the face.
  it("keeps no more of a face wider than tall for the corner than of one as wide as that is tall", () => {
    const rare = { ...FACE, rarity: "rare" as const }, legOn = (w: number, h: number) => /data-rarity-mark="rare"[^>]*style="[^"]*?width:(\d+)px/.exec(render(testStore().store, createElement(Card, { face: rare, w, h, zone: "shop" })))?.[1];
    expect(legOn(420, 180)).toBeDefined();
    expect(legOn(420, 180)).toBe(legOn(180, 252));
    expect(titleRoom(rare, 420, undefined, 180)).toBe(titleRoom(rare, 180, undefined, 252));
  });
});
