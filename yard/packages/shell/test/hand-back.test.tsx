// A card put back by a key keeps the focus, so that the keys go on from it, and the hand says it is no more than that
// (ui/hand/now.ts `HandNow.back`). Regression (a player's look at Last Train, 2026-12-24): after Escape the hand said the
// card was read, as if pointed at, and the lever stayed dim for a card nobody was going to play.

import { createElement } from "react";
import { afterEach, expect, it } from "vitest";
import type { CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { setInputKind } from "../src/app/input.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handNow } from "../src/ui/hand/now.ts";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), waits: true, ways: [] }));
const row = { x: 0, y: 600, w: 700, h: 190 };
const hand = (up: number | null) => createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards, up, onUp: () => {}, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 590 }, says: "the table" } } as never));

afterEach(() => setInputKind("mouse"));

it("says of a card put back by a key that nobody has gone to it since, until the focus goes to a card anew", async () => {
  const page = await mounted(hand(null));
  await page.after(() => setInputKind("keys"));
  await page.focus("data-hand-card", "2");
  expect(handNow.get()).toEqual({ uid: 2, by: "read", over: null, key: null, marked: [] });
  await page.after(() => page.draw(hand(2)));
  expect(handNow.get()).toMatchObject({ uid: 2, by: "up" });
  await page.after(() => page.draw(hand(null)));
  expect(handNow.get()).toEqual({ uid: 2, by: "read", over: null, key: null, marked: [], back: true });
  await page.focus("data-hand-card", "3");
  expect(handNow.get()).toEqual({ uid: 3, by: "read", over: null, key: null, marked: [] });
  await page.focus("data-hand-card", "2");
  expect(handNow.get()).toEqual({ uid: 2, by: "read", over: null, key: null, marked: [] });
});
