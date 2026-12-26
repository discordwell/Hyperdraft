// A card that needs a foe is aimed from its place (`HandCard.aims`, ui/AimLayer.tsx). The owner, 2026-12-24: it "stays in the
// hand, raised, where it was taken up", and one drawn arrow goes from it to the pointer; let go over a foe it is the blow,
// and anywhere else the card lies as before.
//
// Regression (a player's film, 2026-12-24): the card held over a foe was stood beside it, over no number, and so leapt from
// one side of the page to the other as the pointer went from foe to foe.
//
// The arrow is a plain one (the owner, 2026-12-24, of a rope: "the leash look is a bit too annoying"): its point is where the
// pointer is, and it takes hold of nothing.

import { createElement } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import type { ActionKey, CardFace } from "../src/game.ts";
import { StoreContext } from "../src/app/context.tsx";
import { FINGER_UP, drags } from "../src/ui/drag.ts";
import type { HandProps } from "../src/ui/hand/Hand.tsx";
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
async function takenUp(how: { readonly aims?: boolean; readonly foes?: readonly (typeof FOES)[number][]; readonly by?: "mouse" | "touch"; readonly at?: { readonly x: number; readonly y: number }; /** The card whose face it comes down on. */ readonly face?: string } & Pick<HandProps, "carries" | "ghost"> = {}) {
  const { aims = true, foes = FOES, by = "mouse", at: pressed = PRESSED, face: on = "2", carries, ghost } = how;
  const cards: HandCard[] = [1, 2, 3].map((uid) => ({ uid, face: face(uid), aims, ways: foes.map((f) => ({ key: `play:${uid}:${f.name}` as ActionKey, at: f.name })) }));
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Hand, { ...(carries === undefined ? {} : { carries }), ...(ghost === undefined ? {} : { ghost }), cards, up: null, onUp: () => {}, row, spots: layHand(3, row.w, { h: 186, w: 156, whole: 140 }), table: { rect: { x: 0, y: 0, w: 700, h: 590 }, says: "the table" }, places: foes.map((f) => ({ ...f, says: f.name })) } as never)));
  const pointer = (x: number, y: number, more: object = {}) => ({ pointerId: 1, isPrimary: true, pointerType: by, button: 0, buttons: 1, clientX: x, clientY: y, timeStamp: 100, ...more });
  await page.press("data-hand-card", on, pointer(pressed.x, pressed.y, { timeStamp: 0 }));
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

it("stands still while it is dragged over two foes, and its arrow says over which it is", async () => {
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

// Regression (2026-12-24): two quick moves along the hand and a press, with no drawing in between. The face of the card read
// first lay over its neighbour's place still, and that card was lifted.
it("is the card whose place the mouse is on as it presses, whichever face lies there; a finger's is the face it is on", async () => {
  for (const face of ["1", "2", "3"]) {
    const card = await takenUp({ face });
    expect([face, (await card.to(340, 300)).arrow]).toEqual([face, "2"]);
    await card.letGo(340, 300);
  }
  const finger = await takenUp({ face: "1", by: "touch" });
  expect((await finger.to(340, 300)).arrow).toBe("1");
  await finger.letGo(340, 300);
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
  // On its upper part the point stays on the foe, under the finger's own.
  const on = await card.to(140, 230);
  expect(on).toMatchObject({ over: "left", holds: true });
  expect(on.head!.y).toBeGreaterThanOrEqual(FOES[0]!.rect.y);
  expect(on.head!.y).toBeLessThanOrEqual(230);
  expect(await card.to(340, 440)).toMatchObject({ over: null, holds: false });
  await card.letGo(340, 440);
});

