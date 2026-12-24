// A card that needs a foe is aimed from its place (`HandCard.aims`, ui/AimLayer.tsx). The owner, 2026-12-24: it "stays in the
// hand, raised, where it was taken up", and one drawn arrow goes from it to the pointer; let go over a foe it is the blow,
// and anywhere else the card lies as before.
//
// Regression (a player's film, 2026-12-24): the card held over a foe was stood beside it, over no number, and so leapt from
// one side of the page to the other as the pointer went from foe to foe.

import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { bowOf, reaches } from "../src/ui/AimLayer.tsx";
import { FINGER_UP, drags } from "../src/ui/drag.ts";
import { Hand } from "../src/ui/hand/Hand.tsx";
import { layHand } from "../src/ui/hand/lay.ts";
import type { HandCard } from "../src/ui/hand/plays.ts";
import { mounted } from "./mounted.ts";

const snap = { shell: { settings: { labels: false }, replayKind: "none" }, legal: [], offered: [] };
const store = {
  fx: { subscribe: () => () => {}, flying: () => false },
  skin: { card: { band: () => "tall" }, fonts: { faces: {} } },
  game: { words: { keywords: {} }, glyphs: {}, art: {} },
  subscribe: () => () => {},
  getSnapshot: () => snap,
  send: vi.fn(),
};
const face = (uid: number) => ({ uid, title: `Card ${uid}`, text: "", kind: "a kind", rarity: "common", art: null, glyph: "star", cost: 1, upgraded: false }) as unknown as CardFace;
const row = { x: 0, y: 600, w: 700, h: 190 };
const FOES = [{ name: "left", rect: { x: 60, y: 200, w: 160, h: 200 } }, { name: "right", rect: { x: 460, y: 200, w: 160, h: 200 } }];
const PRESSED = { x: 350, y: 700 };

beforeEach(() => void store.send.mockClear());

/** A hand of three on a page with these foes, its second card taken up by a pointer that has gone to `at` by some steps. */
async function takenUp(how: { readonly aims?: boolean; readonly foes?: readonly (typeof FOES)[number][]; readonly by?: "mouse" | "touch" } = {}) {
  const { aims = true, foes = FOES, by = "mouse" } = how;
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), aims, ways: foes.map((f) => ({ key: `play:${uid}:${f.name}` as ActionKey, at: f.name })) }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { cards, up: null, onUp: () => {}, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 590 }, says: "the table" }, places: foes.map((f) => ({ ...f, says: f.name })) } as never)));
  const pointer = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: by, button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: 100, ...more });
  await page.press("data-hand-card", "2", pointer(PRESSED.x, PRESSED.y, { timeStamp: 0 }));
  /** Everything of the card that is seen: in its place, raised, and under the pointer. */
  const seen = () => JSON.stringify([page.styles("data-hand-card")[1], page.styles("data-raised"), page.styles("data-drag-ghost")].map((s) => JSON.stringify(s, (k, v) => (k === "" || /^\d+$/.test(k) || ["left", "top", "width", "height", "translate", "transform", "opacity"].includes(k) ? v : undefined))));
  return {
    page, seen,
    to: async (x: number, y: number) => {
      await page.tells("pointermove", pointer(x, y));
      const [arrow] = page.of("svg").filter((a) => a["data-arrow"] !== undefined);
      return { seen: seen(), arrow: arrow?.["data-arrow"], holds: arrow?.["data-holds"] !== undefined, head: drags.get() === null ? null : { x: drags.get()!.x, y: drags.get()!.y }, over: drags.get()?.over ?? null };
    },
    letGo: (x: number, y: number) => page.tells("pointerup", pointer(x, y, { buttons: 0, timeStamp: 1000 })),
  };
}

/** Across the page at the height of both foes, in steps of 20 px, there and back. */
const ACROSS = [...Array.from({ length: 34 }, (_, i) => 20 + 20 * i), ...Array.from({ length: 34 }, (_, i) => 680 - 20 * i)];

it("stands still while it is dragged over two foes, and its arrow takes hold of each", async () => {
  const card = await takenUp();
  const steps = [];
  for (const x of ACROSS) steps.push(await card.to(x, 300));
  expect(new Set(steps.map((s) => s.seen)).size).toBe(1);
  expect(card.page.styles("data-drag-ghost")).toEqual([]);
  expect(new Set(steps.map((s) => s.arrow))).toEqual(new Set(["2"]));
  steps.forEach((s, i) => expect([ACROSS[i], s.holds]).toEqual([ACROSS[i], FOES.some((f) => ACROSS[i]! >= f.rect.x && ACROSS[i]! <= f.rect.x + f.rect.w)]));
  await card.letGo(20, 300);
  // The same film of a card that goes with the pointer does see it move.
  const carried = await takenUp({ aims: false });
  const went = new Set<string>();
  for (const x of ACROSS.slice(0, 6)) went.add((await carried.to(x, 300)).seen);
  expect(went.size).toBe(6);
  await carried.letGo(350, 700);
  await vi.waitFor(() => expect(drags.getBack()).toBeNull());
});

it("is the blow where it is let go over a foe, and no play anywhere else, though one foe stands alone", async () => {
  for (const foes of [FOES, FOES.slice(0, 1)]) {
    const open = await takenUp({ foes });
    await open.to(340, 300);
    await open.letGo(340, 300);
    expect(store.send).not.toHaveBeenCalled();
    // Nothing of it flies home: it never left.
    expect([drags.get(), drags.getBack()]).toEqual([null, null]);
    expect(open.page.of("svg").filter((a) => a["data-arrow"] !== undefined)).toEqual([]);
  }
  const card = await takenUp();
  await card.to(500, 300);
  await card.letGo(500, 300);
  expect(store.send.mock.calls).toEqual([[{ kind: "act", key: "play:2:right" }]]);
});

it("is aimed by a finger that stands under what it is for, or on it", async () => {
  const card = await takenUp({ by: "touch" });
  const under = await card.to(140, 440);
  expect(under).toMatchObject({ head: { x: 140, y: 440 - FINGER_UP }, over: "left", holds: true });
  // On its upper part the head is over the foe already, and the finger is what is on it.
  expect(await card.to(140, 230)).toMatchObject({ head: { x: 140, y: 230 - FINGER_UP }, over: "left", holds: true });
  expect(await card.to(340, 440)).toMatchObject({ over: null, holds: false });
  await card.letGo(340, 440);
});

it("bends its arrow up out of the card, so that its head never turns over, and stops it at a thing's edge", () => {
  const from = { x: 400, y: 600 };
  // Straight across the card itself, high and low: from one step to the next it turns by no more than the way it goes round.
  for (const y of [100, 400, 590, 640]) {
    const turns = Array.from({ length: 81 }, (_, i) => bowOf(from, { x: 200 + 5 * i, y }).turn);
    for (const t of turns) expect(t).toBeLessThan(0);
    turns.slice(1).forEach((t, i) => expect(Math.abs(t - turns[i]!)).toBeLessThan(0.2));
  }
  // A head 14 px round stands beside it whichever way it comes, and touches it.
  const thing = { x: 360, y: 200, w: 80, h: 40 };
  for (let x = 0; x <= 800; x += 50) {
    const start = { x, y: 600 }, at = reaches(start, thing), { turn } = bowOf(start, { x: 400, y: 220 });
    const [cx, cy] = [at.x - 14 * Math.cos(turn), at.y - 14 * Math.sin(turn)];
    const off = Math.max(thing.x - cx, cx - thing.x - thing.w, thing.y - cy, cy - thing.y - thing.h);
    expect([x, Math.round(off * 10) / 10]).toEqual([x, 14]);
  }
});
