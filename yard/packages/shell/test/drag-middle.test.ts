// A held thing's own middle decides the place it is over, never the spot it was taken at (asked for so of every game,
// 2026-12-24): `startDrag`'s `by`, and `middleOf`, which says where that middle is as the page draws the card.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { HeldSize } from "../src/ui/drag.ts";
import { DragStore, drawnAt, middleOf, startDrag } from "../src/ui/drag.ts";

let win: EventTarget;
beforeEach(() => {
  win = new EventTarget();
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] }));
});
afterEach(() => vi.unstubAllGlobals());

/** The places of the page: each 100 px of it from the left, from 300 px down to 500. */
const over = (x: number, y: number): string | null => (y >= 300 && y < 500 ? `block:${Math.floor(x / 100)}` : null);
const CARD = { x: 400, y: 700, w: 280, h: 200 };

/** A card taken at this share of its width and height, and moved until its middle is at `to`: the drag then, and the place it was let go over. */
function taken(share: { readonly x: number; readonly y: number }, to: { readonly x: number; readonly y: number }, opts: { readonly by?: "middle"; readonly size?: HeldSize } = { by: "middle" }) {
  const store = new DragStore(), dropped: (string | null)[] = [];
  if (opts.size !== undefined) store.sizeAt = () => opts.size!;
  const press = { x: CARD.x + share.x * CARD.w, y: CARD.y + share.y * CARD.h };
  const pointer = (type: string, x: number, y: number) => Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType: "mouse", button: 0, buttons: 1, clientX: x, clientY: y });
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", press.x, press.y) as unknown as PointerEvent, card: CARD, blocked: () => false, onDrop: (_, on) => (dropped.push(on), "taken"), over, store, ...(opts.by === undefined ? {} : { by: opts.by }) });
  const at = { x: press.x + to.x - (CARD.x + CARD.w / 2), y: press.y + to.y - (CARD.y + CARD.h / 2) };
  win.dispatchEvent(pointer("pointermove", at.x, at.y));
  const held = store.get()!;
  win.dispatchEvent(pointer("pointerup", at.x, at.y));
  return { held, dropped };
}

const ENDS = [0.02, 0.5, 0.98].flatMap((x) => [0.05, 0.95].map((y) => ({ x, y })));

it("a card is over the place its own middle is on, wherever it was taken, and goes there as it is let go", () => {
  for (const share of ENDS) {
    const { held, dropped } = taken(share, { x: 610, y: 400 });
    expect(held.over, JSON.stringify(share)).toBe("block:6");
    expect([Math.round(held.mid!.x), Math.round(held.mid!.y)]).toEqual([610, 400]);
    expect(dropped).toEqual(["block:6"]);
  }
  // Its middle off the places, though the pointer is on one.
  expect(taken({ x: 0.5, y: 0.05 }, { x: 610, y: 560 }).held.over).toBeNull();
});

it("its middle stays where it was when the page draws it in another size", () => {
  const size = { w: 120, h: 90, middle: true } as const;
  for (const share of ENDS) {
    const { held, dropped } = taken(share, { x: 610, y: 400 }, { by: "middle", size }), drawn = drawnAt(held, size);
    expect([Math.round(drawn.x - drawn.grab.x + drawn.w / 2), Math.round(drawn.y - drawn.grab.y + drawn.h / 2), drawn.w, drawn.h]).toEqual([610, 400, 120, 90]);
    expect(dropped).toEqual(["block:6"]);
  }
});

it("one that hangs over the finger is over the place under the drawn card's middle, as high as the finger", () => {
  const { held } = taken({ x: 0.1, y: 0.5 }, { x: 610, y: 400 }, { by: "middle", size: { w: 90, h: 60, above: 20 } });
  expect(middleOf(held, { w: 90, h: 60, above: 20 })).toEqual({ x: held.x, y: held.y });
  expect(held.over).toBe(over(held.x, held.y));
});

it("a game that asks for nothing goes by the pointer, as before", () => {
  const { held } = taken({ x: 0.98, y: 0.5 }, { x: 610, y: 400 }, {});
  expect(held.mid).toBeUndefined();
  expect(held.over).toBe("block:7");
});
