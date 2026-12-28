// What is laid over a page, on a phone: a card taken up large hides nobody it is weighed against, and no ring is drawn across it.
// Regressions (a newcomer's tutorial on a phone, 2026-12-27): Code Freeze, taken up to be read, stood on the foe with its health and its hits; and the
// lesson's ring for the small card stood across the words of its large picture.

import { createElement } from "react";
import { expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { setInputKind } from "../src/app/input.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { ActionKey, CardFace } from "../src/game.ts";
import { boxFor } from "../src/layout/screens.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { showsAll, standAside } from "../src/ui/hand/row.ts";
import { isUnder } from "../src/wiki/Coached.tsx";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = { fx: { subscribe: () => () => {}, flying: () => false }, skin: { card: { band: () => "tall" }, fonts: { faces: {} } }, game: { words: { keywords: {} }, glyphs: {}, art: {} }, subscribe: () => () => {}, getSnapshot: () => snap, send: () => {} };
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "Gain 5 Block.", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;

it.each([1, 2, 3, 4, 5])("the card for the table leaves the foe in sight, whichever of five is taken up: %i", async (up) => {
  const at = boxFor({ w: 844, h: 390 }, "phone", true), uids = [1, 2, 3, 4, 5], row = { x: 137, y: 266, w: 514, h: 122 }, foe = { x: 428, y: 84, w: 132, h: 164 };
  if (!at.ok) throw new Error("no box");
  const page = await mounted(createElement(BoxContext.Provider, { value: at.box as never }, createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards: uids.map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up, onUp: () => {}, row, spots: layHand(5, row.w, { h: 122, w: 104, whole: 140 }), table: { rect: { x: 0, y: 48, w: 844, h: 210 }, says: "the table" }, places: [{ name: "foe", rect: foe }] as never }))));
  const [large] = page.styles("data-peek") as unknown as readonly { readonly left: number | string; readonly width: number | string }[], left = Number.parseFloat(String(large!.left)), wide = Number.parseFloat(String(large!.width));
  expect(wide).toBeGreaterThan(200);
  expect([left, left + wide <= foe.x || left >= foe.x + foe.w]).toEqual([left, true]);
});

// Regression (the same newcomer in Act 2): a card held up stood in the row, the other seven of eight were pressed into strips of 16 px, and it lay on the answers it asks for.
it.each([1, 4, 8])("a card held up stands over the row where it has room there, and nobody is pressed together for it: %i of 8", async (up) => {
  const at = boxFor({ w: 844, h: 390 }, "phone", true), uids = [1, 2, 3, 4, 5, 6, 7, 8], row = { x: 92, y: 264, w: 604, h: 122 }, look = { w: 172, h: 192 }, spots = layHand(8, row.w, { h: 122, w: 104, whole: 140, raised: 0 });
  if (!at.ok) throw new Error("no box");
  const page = await mounted(createElement(BoxContext.Provider, { value: at.box as never }, createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards: uids.map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up, onUp: () => {}, row, spots, look, table: { rect: { x: 0, y: 48, w: 844, h: 210 }, says: "the table" } }))));
  const [large] = page.styles("data-peek") as unknown as readonly { readonly top: number | string; readonly height: number | string }[];
  expect(Number.parseFloat(String(large!.top)) + Number.parseFloat(String(large!.height))).toBeLessThanOrEqual(row.y);
  const strips = spots.map((s) => ({ x: s.x, w: s.w })), pressed = standAside(strips, up - 1, { x: strips[up - 1]!.x - 60, w: 224 }, { left: 0, right: row.w });
  expect(showsAll(strips, pressed, up - 1)).toBe(false);
  expect(showsAll(strips, strips.map(() => 0), up - 1)).toBe(true);
});

// Regression (the same newcomer): they tapped the open ground twice, and the card they had taken up stayed up.
it("a finger's tap on nothing puts the card that is up back, and one on a thing that explains itself does not", async () => {
  setInputKind("touch");
  const at = boxFor({ w: 844, h: 390 }, "phone", true), ups: (number | null)[] = [], foe = { x: 428, y: 84, w: 132, h: 164 };
  if (!at.ok) throw new Error("no box");
  const page = await mounted(createElement(BoxContext.Provider, { value: at.box as never }, createElement(StoreContext.Provider, { value: store as never }, createElement("div", { "data-ground": "" }), createElement("div", { "data-tip": "Block", "data-says": "" }), createElement(Hand, { cards: [1, 2].map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: "foe" }] })), up: 1, onUp: (uid) => void ups.push(uid), row: { x: 137, y: 266, w: 514, h: 122 }, spots: layHand(2, 514, { h: 122, w: 104, whole: 140 }), table: { rect: { x: 0, y: 48, w: 844, h: 210 }, says: "the table" }, places: [{ name: "foe", rect: foe }] as never }))));
  await page.point("data-says");
  await page.click({ detail: 1 });
  expect(ups).toEqual([]);
  await page.point("data-ground");
  await page.click({ detail: 1 });
  expect(ups).toEqual([null]);
  setInputKind("mouse");
});

it("the lesson's ring is drawn round nothing that lies under a large card or a sheet", () => {
  const box = (x: number, y: number, w: number, h: number, over: readonly unknown[] = []) => ({ getBoundingClientRect: () => ({ left: x, top: y, right: x + w, bottom: y + h }), contains: () => false, querySelectorAll: () => over }) as unknown as HTMLElement;
  const card = box(200, 300, 100, 120);
  expect(isUnder(box(0, 0, 844, 390, [box(150, 80, 220, 300)]), card)).toBe(true);
  expect(isUnder(box(0, 0, 844, 390, [box(400, 80, 220, 300)]), card)).toBe(false);
  expect(isUnder(box(0, 0, 844, 390), card)).toBe(false);
});
