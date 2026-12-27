// After every way a card can leave the hand, the next pull is taken: at each place a card of the hand lies as the pointer comes, and at
// each place one will lie as soon as the pointer has left the row.
//
// Regression (a newcomer, 2026-12-27): a card was given to a foe by a press. The hand stands still under the pointer that pressed it (the
// owner, 2026-12-23), so its last card was a card's width short of where it lies in a hand of so many; the next pull began there, took no
// card and said nothing. A card that is pulled out of the hand lays it anew at once, and so nobody had seen it.

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { drags } from "../src/ui/drag.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: vi.fn(),
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 1100, h: 194 }, SIZE = { h: 194, w: 158, whole: 140 }, FOE = { name: "foe", rect: { x: 460, y: 200, w: 160, h: 200 } };
const at = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, movementX: 9, movementY: 0, timeStamp: 100, ...more });
const px = (v: unknown): number => Number.parseFloat(String(v)) || 0;

/** What each way does to a hand of these cards, with the pointer on the middle one. */
const WAYS = {
  "given by a press, for a question": { asks: true, pulls: false },
  "pulled onto a foe": { asks: false, pulls: true },
  "gone by itself, with the pointer on it": { asks: false, pulls: false },
} as const;

it.each(Object.entries(WAYS).flatMap(([name, way]) => [3, 5, 8].flatMap((n) => [0, Math.floor(n / 2), n - 1].map((k) => [name, n, k + 1, way] as const))))("%s: of a hand of %i its card %i", async (_, n, gone, way) => {
  const uids = Array.from({ length: n }, (_, i) => i + 1), left = uids.filter((uid) => uid !== gone);
  const hand = (of: readonly number[], asks: boolean) => {
    const cards: HandCard[] = of.map((uid) => ({ uid, face: face(uid), aims: true, ways: [{ key: `play:${uid}` as ActionKey, at: "foe" }], ...(asks ? { answer: `give:${uid}` as ActionKey } : {}) }));
    return createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards, up: null, onUp: () => {}, row, spots: layHand(of.length, row.w, SIZE), table: { rect: { x: 0, y: 0, w: 1100, h: 590 }, says: "the table" }, places: [FOE] as never }));
  };
  const lies = layHand(n, row.w, SIZE)[gone - 1]!, middle = lies.x + lies.inSight / 2, next = layHand(n - 1, row.w, SIZE);
  /** The pull that begins at `x` in the row: whose it is, or null. The card is put back. */
  const takes = async (x: number): Promise<number | null> => {
    const page = await mounted(hand(uids, way.asks));
    await page.move("data-hand-card", String(gone), at(middle, 700, { buttons: 0 }));
    if (way.pulls) {
      await page.press("data-hand-card", String(gone), at(middle, 700, { timeStamp: 0 }));
      await page.tells("pointermove", at(540, 300));
      await page.tells("pointerup", at(540, 300, { buttons: 0, timeStamp: 900 }));
    }
    await page.after(() => page.draw(hand(left, false)));
    // Whatever stands there, the last over the first, as the page has it before anybody moves again.
    const under = (["data-also-of", "data-place-of"] as const).flatMap((attr) => page.of("div").flatMap((d) => (d[attr] === undefined ? [] : [{ attr, uid: d[attr]! }])).map((d, i) => ({ ...d, box: page.styles(attr)[i]! })));
    const on = under.filter(({ box }) => x >= px(box["left"]) && x < px(box["left"]) + px(box["width"])).at(-1);
    if (on !== undefined) {
      await page.press(on.attr, on.uid, at(x, 700, { timeStamp: 2000 }));
      await page.tells("pointermove", at(540, 300, { timeStamp: 2100 }));
    }
    const taken = drags.get()?.uid ?? null;
    if (taken !== null) await page.tells("pointerup", at(20, 100, { buttons: 0, timeStamp: 3000 }));
    await page.away();
    return taken;
  };
  const missed: string[] = [];
  for (const [i, spot] of next.entries()) {
    const x = spot.x + spot.inSight / 2, took = await takes(x);
    if (took === null) missed.push(`nobody at ${x}, where card ${left[i]} goes`);
  }
  expect(missed).toEqual([]);
});
