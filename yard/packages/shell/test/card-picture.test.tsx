// A card is drawn again as the picture its face names comes. Regression (2026-12-23, Delve's lesson): kept as it was drawn
// while nothing of its face changed, the first card a new player sees stood on bare bands for as long as he looked at it.

import type { ReactElement } from "react";
import { createElement } from "react";
import { expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { CardProps } from "../src/ui/card/Card.tsx";
import { Card } from "../src/ui/card/Card.tsx";
import { render, testStore } from "./helpers.ts";

const face: CardFace = { uid: 1, id: "beam", title: "Beam", text: "Deal 9 damage.", kind: "attack", rarity: "common", art: "card/beam", glyph: null, cost: 1, upgraded: false };

it("is drawn again when the picture its face names has come, and not while nothing changed", () => {
  const { game } = testStore().store;
  let made: string | null = null;
  const { store } = testStore({ game: { ...game, art: { ...game.art, picture: () => made } } });
  /** What a page that draws the card hands on to the part of it that is kept. */
  const drawn = () => {
    let el: ReactElement<CardProps> | null = null;
    render(store, createElement(() => ((el = Card({ face: { ...face }, w: 152, h: 212 }) as ReactElement<CardProps>), null)));
    return el! as ReactElement<CardProps> & { readonly type: { readonly compare: (a: CardProps, b: CardProps) => boolean } };
  };
  const bare = drawn(), still = drawn();
  expect(bare.type.compare(bare.props, still.props)).toBe(true);
  made = "blob:beam";
  expect(bare.type.compare(bare.props, drawn().props)).toBe(false);
});
