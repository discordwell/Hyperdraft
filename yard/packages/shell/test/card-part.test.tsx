// A right click anywhere on a card is the card's, for its upgrades: a part of it with words of its own (its kind, its
// rarity's mark) leaves the press to it. Regression (Mothlight's reward page, 2026-12-22): the kind stands in the middle
// of the card, and a right click there said what the kind means.

import type { MouseEvent } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { RIGHT_CLICK } from "../src/ui/Tip.tsx";
import { wordOnPage } from "../src/ui/Words.tsx";
import { Card } from "../src/ui/card/Card.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, title: "Beam", text: "Deal 9 damage.", kind: "attack", rarity: "rare", art: null, glyph: null, cost: 1, upgraded: false };

describe("a part of a card with words of its own", () => {
  it("says that its press is the card's, the kind and the rarity both", () => {
    const { store } = testStore({ game: { ...tiny, words: { ...tiny.words, kinds: { attack: "It deals damage." } } } });
    const parts = render(store, createElement(Card, { face, w: 152, h: 212, zone: "reward" })).match(/<span[^>]*data-tip="[^>]*>/g) ?? [];
    expect(parts).toHaveLength(2);
    for (const part of parts) expect(part).toContain('data-tip-acts="true"');
  });

  it("holds nothing at a right click inside a card, and its own words on the page, and is marked so", () => {
    let held = 0;
    const tip = wordOnPage({ onPointerDown: () => {}, onPointerUp: () => {}, onContextMenu: (_: MouseEvent<HTMLElement>) => void held++ });
    const at = (inCard: boolean) => ({ currentTarget: { parentElement: { closest: () => (inCard ? {} : null) } } }) as unknown as MouseEvent<HTMLElement>;
    tip.onContextMenu(at(true));
    expect(held).toBe(0);
    tip.onContextMenu(at(false));
    expect(held).toBe(1);
    const marked = (inCard: boolean): string | undefined => {
      const attrs = new Map<string, string>();
      tip.ref({ parentElement: { closest: () => (inCard ? {} : null) }, setAttribute: (k: string, v: string) => attrs.set(k, v) } as unknown as HTMLElement);
      return attrs.get(RIGHT_CLICK);
    };
    expect([marked(true), marked(false)]).toEqual(["outer", "own"]);
  });
});
