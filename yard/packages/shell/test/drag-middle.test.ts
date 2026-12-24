// What is held goes by its own middle (ui/drag.ts `heldAt`; the owner, 2026-12-24, for every game in which something is
// carried): "The thing's own middle decides the place, never the spot at which it was taken. It can be taken by any part of
// it that is drawn." A card of the hand taken by its head was over the table while all of it still lay in the hand, and one
// taken by a corner landed beside the place it covered.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { DragState } from "../src/ui/drag.ts";
import { carry, DragStore, drawnAt, heldAt, startDrag } from "../src/ui/drag.ts";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** An element of the page: its box, and what it says of itself. */
class El {
  readonly parentElement = null;
  readonly box: Box;
  readonly dataset: Record<string, string>;
  constructor(box: Box, dataset: Record<string, string> = {}) {
    [this.box, this.dataset] = [box, dataset];
  }
  getBoundingClientRect = () => ({ left: this.box.x, top: this.box.y, right: this.box.x + this.box.w, bottom: this.box.y + this.box.h });
}

/** Three places side by side over a hand: the last goes by the pointer. */
const HAND: Box = { x: 0, y: 560, w: 1000, h: 200 };
const PLACES = [new El({ x: 100, y: 100, w: 150, h: 200 }, { drop: "left" }), new El({ x: 250, y: 100, w: 150, h: 200 }, { drop: "right" }), new El({ x: 600, y: 100, w: 60, h: 60 }, { drop: "small", dropBy: "pointer" })];
const CARD: Box = { x: 400, y: 570, w: 120, h: 170 };
/** Where a card is taken: near each of its corners, and by its middle. */
const TAKEN = [[4, 4], [116, 4], [4, 166], [116, 166], [60, 85]] as const;

let win: EventTarget;
beforeEach(() => {
  win = new EventTarget();
  vi.stubGlobal("window", win);
  vi.stubGlobal("Element", El);
  vi.stubGlobal("getComputedStyle", () => ({ overflowX: "visible", overflowY: "visible" }));
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: (q: string) => (q.includes("hand") ? new El(HAND) : null), querySelectorAll: (q: string) => (q === "[data-drop]" ? PLACES : []) }));
});
afterEach(() => vi.unstubAllGlobals());

const pointer = (type: string, x: number, y: number, pointerType: string, at = 0) => Object.defineProperty(Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType, button: 0, buttons: 1, clientX: x, clientY: y }), "timeStamp", { value: at });
/** The card, taken `by` a point of it and brought to where its middle is at `to`: what it was over there, and what it was let go on. */
function brought(by: readonly [number, number], to: { readonly x: number; readonly y: number }, pointerType: string, takes?: (target: string) => boolean) {
  const store = new DragStore(), drops: (string | null)[] = [];
  const at = [to.x - CARD.w / 2 + by[0], to.y - CARD.h / 2 + by[1]] as const;
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", CARD.x + by[0], CARD.y + by[1], pointerType) as unknown as PointerEvent, card: CARD, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken"), ...(takes === undefined ? {} : { takes }), store });
  win.dispatchEvent(pointer("pointermove", at[0], at[1], pointerType));
  const over = store.get()?.over ?? null;
  win.dispatchEvent(pointer("pointerup", at[0], at[1], pointerType, 1000));
  return { over, drops };
}

for (const kind of ["mouse", "touch"])
  it(`by ${kind}: it lands where its middle is, wherever on it it was taken`, () => {
    for (const by of TAKEN) {
      // A little to either side of the line between the two places: the pointer is over the other one for some of these.
      expect(brought(by, { x: 240, y: 200 }, kind), `taken at ${by.join()}`).toEqual({ over: "left", drops: ["left"] });
      expect(brought(by, { x: 260, y: 200 }, kind), `taken at ${by.join()}`).toEqual({ over: "right", drops: ["right"] });
    }
  });

it("is still in the hand while its middle is, though the pointer that has it by its head is well out of it", () => {
  for (const by of TAKEN) expect(brought(by, { x: 240, y: 570 }, "mouse").over, `taken at ${by.join()}`).toBeNull();
});

it("a near miss counts, by half the card, for the nearest place; a clear one goes home", () => {
  expect(brought([4, 4], { x: 400 + 55, y: 200 }, "mouse")).toEqual({ over: "right", drops: ["right"] });
  expect(brought([4, 4], { x: 400 + 65, y: 200 }, "mouse").over).toBeNull();
  expect(brought([116, 166], { x: 240, y: 300 + 55 }, "touch").over).toBe("left");
  expect(brought([116, 166], { x: 260, y: 300 + 65 }, "touch").over).toBeNull();
});

it("beside a place already as it is taken up, it is over none till it has been taken somewhere", () => {
  const store = new DragStore(), drops: (string | null)[] = [], beside: Box = { x: 410, y: 180, w: 120, h: 40 };
  const press = (by: number) => {
    startDrag({ uid: 0, from: "line", event: pointer("pointerdown", 420, 200, "touch") as unknown as PointerEvent, card: beside, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken"), store });
    win.dispatchEvent(pointer("pointermove", 420 - by, 200, "touch"));
    const over = store.get()?.over;
    win.dispatchEvent(pointer("pointerup", 420 - by, 200, "touch", 1000));
    return over;
  };
  expect(press(20)).toBeNull();
  expect(drops).toEqual([]);
  expect(press(60)).toBe("right");
  expect(drops).toEqual(["right"]);
});

it("a place that would refuse it is none: it is over the next one that takes it, or over nothing", () => {
  expect(brought([4, 4], { x: 260, y: 200 }, "mouse", (t) => t === "left")).toEqual({ over: "left", drops: ["left"] });
  expect(brought([4, 4], { x: 330, y: 200 }, "mouse", (t) => t === "left").over).toBeNull();
});

it("a place that goes by the pointer takes it where the pointer is, and not where its middle is", () => {
  expect(brought([4, 4], { x: 630 + 56, y: 130 + 81 }, "mouse")).toEqual({ over: "small", drops: ["small"] });
  expect(brought([4, 4], { x: 630, y: 130 }, "mouse").over).toBeNull();
});

it("one that is aimed goes by its arrow's point: the card itself stays where it lies", () => {
  const store = new DragStore();
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", CARD.x + 4, CARD.y + 4, "mouse") as unknown as PointerEvent, card: CARD, blocked: () => false, onDrop: () => "taken", aims: true, store });
  win.dispatchEvent(pointer("pointermove", 260, 200, "mouse"));
  expect(store.get()?.over).toBe("right");
  win.dispatchEvent(pointer("pointerup", 260, 200, "mouse", 1000));
});

it("taken up by a click it goes by its middle too", () => {
  const store = new DragStore();
  const stop = carry({ uid: 7, from: "hand", card: CARD, at: { clientX: CARD.x + 4, clientY: CARD.y + 4 }, onLost: () => undefined, store });
  win.dispatchEvent(pointer("pointermove", 240 - 56, 200 - 81, "mouse"));
  expect(store.get()?.over).toBe("left");
  win.dispatchEvent(pointer("pointermove", 260 - 56, 200 - 81, "mouse"));
  expect(store.get()?.over).toBe("right");
  stop(false);
});

it("drawn at another size over a place, it is drawn about that middle, or hung over it", () => {
  for (const [x, y] of TAKEN) {
    const held: DragState = { uid: 7, from: "hand", x: 180 + x, y: 115 + y, grab: { x, y }, w: 120, h: 170, over: null };
    expect(heldAt(drawnAt(held, null))).toEqual({ x: 180, y: 115, w: 120, h: 170 });
    expect(heldAt(drawnAt(held, { w: 60, h: 80 }))).toEqual({ x: 210, y: 160, w: 60, h: 80 });
    expect(heldAt(drawnAt(held, { w: 60, h: 80, above: 20 }))).toEqual({ x: 210, y: 100, w: 60, h: 80 });
  }
});
