// A press on the hand while cards are still on their way to it by air: it is for the card that is seen there, or for nothing.
// Regression (another game's lead, 2026-12-24): a press where a card was still to land picked that card up, which nobody had
// seen there yet.

import { createElement, useState } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { drags } from "../src/ui/drag.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import { handNow } from "../src/ui/hand/now.ts";
import { TABLE } from "../src/ui/hand/plays.ts";
import { Knot, mounted } from "./mounted.ts";

/** The cards in the air, and who asks to be told of them. */
const air = new Set<number>(), told = new Set<() => void>();
const snap = { shell: { settings: { labels: false }, replayKind: "none", drawer: null }, legal: [], offered: [] };
const store = {
  fx: { subscribe: (fn: () => void) => (told.add(fn), () => told.delete(fn)), flying: (uid: number) => air.has(uid) },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: () => {},
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 }, spots = layHand(3, row.w, { h: 186, w: 156, whole: 140 });
const pointer = (x: number, y: number) => ({ pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y, movementX: 1, movementY: 0, timeStamp: 1000, detail: 1 });
/** The middle of the place the third card is on its way to. */
const THERE = spots[2]!.x + spots[2]!.w / 2;

beforeEach(() => air.clear());

async function hand() {
  const Page = () => {
    const [up, setUp] = useState<number | null>(null);
    return createElement(Hand, { cards: [1, 2, 3].map((uid) => ({ uid, face: face(uid), ways: [{ key: `play:${uid}` as ActionKey, at: TABLE }] })), up, onUp: setUp, row, spots, table: { rect: { x: 0, y: 0, w: 700, h: 560 }, says: "the table" } });
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  /** Which card a press on this one's face takes, at the third one's place, pulled up out of the row. */
  const taken = async (uid: number): Promise<number | null> => {
    await page.press("data-hand-card", `${uid}`, pointer(THERE, 700));
    await page.tells("pointermove", pointer(THERE, 400));
    const held = drags.get()?.uid ?? null;
    await page.tells("blur", {});
    return held;
  };
  return { page, taken, lands: (uid: number) => page.after(() => (air.delete(uid), told.forEach((fn) => fn()))) };
}

it("lets a press through where a card is still to land, and takes it once the card is there", async () => {
  air.add(3);
  const { page, lands } = await hand();
  const places = () => page.styles("data-place-of").map((s) => s["pointerEvents"]);
  const controls = () => page.styles("data-fan").map((s) => s["pointerEvents"]);
  const faces = () => page.styles("data-aside").map((s) => s["pointerEvents"]);
  expect([places(), controls(), faces()]).toEqual([["auto", "auto", "none"], ["auto", "auto", "none"], ["auto", "auto", "none"]]);
  await lands(3);
  expect([places(), controls(), faces()]).toEqual([["auto", "auto", "auto"], ["auto", "auto", "auto"], ["auto", "auto", "auto"]]);
});

it("gives a press on a card that is on its way aside to that card, though another is to land there", async () => {
  air.add(3);
  const { taken, lands } = await hand();
  expect(await taken(2)).toBe(2);
  await lands(3);
  // As the row lies then, that place is the third one's, and what lies over it is a face on its way (use-row.ts `whose`).
  expect(await taken(2)).toBe(3);
});

it("reads the card the mouse is on, and none that is still to land there", async () => {
  air.add(3);
  const { page, lands } = await hand();
  await page.move("data-hand-card", "2", pointer(THERE, 700));
  expect(handNow.get()).toMatchObject({ uid: 2, by: "read" });
  await lands(3);
  await page.move("data-hand-card", "2", pointer(THERE + 1, 700));
  expect(handNow.get()).toMatchObject({ uid: 3, by: "read" });
});

// Regression (another game's lead, 2026-12-24): of a hand that made room for cards that came, one was pressed while it was
// still on its way aside. The one that was to stand there was picked up in its place, and played.
it("takes the card that is seen where it is pressed, though the row is on its way and that place is another's", async () => {
  const { page, taken } = await hand();
  const glides = vi.spyOn(Knot.prototype, "getAnimations").mockReturnValue([{}] as never);
  expect(await taken(2)).toBe(2);
  // The click of a press is for the card the press was for, though the row lies by then.
  await page.press("data-hand-card", "2", pointer(THERE, 700));
  glides.mockRestore();
  await page.tells("pointerup", pointer(THERE, 700));
  await page.point("data-hand-card", "2", pointer(THERE, 700));
  await page.click(pointer(THERE, 700));
  expect(drags.get()).toMatchObject({ uid: 2, carried: true });
  await page.tells("blur", {});
  expect(await taken(2)).toBe(3);
});
