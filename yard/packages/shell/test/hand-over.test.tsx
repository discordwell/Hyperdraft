// A game's own mark over a card of the hand (`HandCard.over`): laid on that card alone, told how much of it is in sight
// beside its neighbour, in place of the slash over the cost, and no press of its own.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { BACK_MS, drags } from "../src/ui/drag.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
import { Hand } from "../src/ui/hand/Hand.tsx";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { TABLE } from "../src/ui/hand/plays.ts";

/** The least of a store a hand asks for. */
const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 };
const lay = (n: number) => layHand(n, row.w, { h: 186, w: 156, whole: 140 });
const TABLE_RECT = { x: 0, y: 0, w: 700, h: 560 };
const markup = (props: Pick<HandProps, "cards"> & Partial<HandProps>): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { up: null, onUp: () => {}, row, spots: lay(props.cards.length), table: { rect: TABLE_RECT, says: "the table" }, ...props })));
const drawn = (n: number, over?: HandCard["over"]): string => {
  const cards: HandCard[] = Array.from({ length: n }, (_, i) => ({ uid: i + 1, face: face(i + 1), ways: [], ...(i === 0 && over !== undefined ? { over } : {}) }));
  return markup({ cards });
};

it("lays a game's mark over the card it is for, in what is in sight of it, and nothing on a card without one", () => {
  const told: number[] = [], over = (inSight: number) => (told.push(inSight), createElement("i", { className: "mark" }));
  const html = drawn(12, over);
  expect(html.match(/class="mark"/g)).toHaveLength(1);
  const first = html.slice(html.indexOf('data-hand-card="1"'), html.indexOf('data-hand-card="2"'));
  expect(first).toContain('class="mark"');
  // The mark says why it can't be played: the slash is left to the others, and its cost can be read.
  expect([first.includes("data-cant-play"), html.match(/data-cant-play/g)!.length]).toEqual([false, 11]);
  expect(html).toMatch(/data-over=""[^>]*pointer-events:none/);
  expect(told[0]).toBe(lay(12)[0]!.inSight);
  expect(told[0]).toBeLessThan(lay(12)[0]!.w);
  drawn(1, over);
  expect(told.at(-1)).toBe(156);
  expect(drawn(12)).not.toContain("data-over");
});

// Regression (Pelagic, 2026-12-23): a card pressed on a fish that was full was played on the water around it.
it("lays what refuses a press on a shut place over the open table, which would play the card", () => {
  const card: HandCard = { uid: 1, face: face(1), ways: [{ key: "play:1" as ActionKey, at: TABLE }] };
  const html = markup({ cards: [card], up: 1, places: [{ name: "fish", rect: { x: 200, y: 200, w: 80, h: 60 }, says: "the fish", shut: "FULL" }] });
  const layer = (from: string): number => Number(/z-index:(\d+)/.exec(html.slice(html.indexOf(from)))![1]);
  const [table, shut] = ['data-spot="stage"', 'data-refuses="fish"'];
  expect(html.indexOf(shut)).toBeGreaterThan(html.indexOf(table));
  expect(layer(shut)).toBe(layer(table));
});

// Regression (Pelagic, 2026-12-23): a card nothing took flew home to a place that showed it whole already, so it was seen twice.
it("keeps the place of a card on its way home faint until it is there", async () => {
  const placeOf = (html: string, uid: number): string => /style="([^"]*)"/.exec(html.slice(html.indexOf(`data-hand-card="${uid}"`)))![1]!;
  drags.springBack({ uid: 2, from: "hand", x: 300, y: 300, grab: { x: 20, y: 30 }, w: 120, h: 170, over: null });
  expect([1, 2].map((uid) => placeOf(drawn(3), uid).includes("opacity"))).toEqual([false, true]);
  await new Promise((r) => setTimeout(r, BACK_MS + 60));
  expect(placeOf(drawn(3), 2)).not.toContain("opacity");
});
