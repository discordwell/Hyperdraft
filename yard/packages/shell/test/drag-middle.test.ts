// What is held goes by its own middle (ui/drag.ts `heldAt`; the owner, 2026-12-24, for every game in which something is
// carried): "The thing's own middle decides the place, never the spot at which it was taken. It can be taken by any part of
// it that is drawn." A card of the hand taken by its head was over the table while all of it still lay in the hand, and one
// taken by a corner landed beside the place it covered.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { carry, DragStore, heldAt, middleOf, startDrag } from "../src/ui/drag.ts";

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
function brought(by: readonly [number, number], to: { readonly x: number; readonly y: number }, pointerType: string, takes?: (target: string) => boolean, away = false) {
  const store = new DragStore(), drops: (string | null)[] = [];
  const at = [to.x - CARD.w / 2 + by[0], to.y - CARD.h / 2 + by[1]] as const;
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", CARD.x + by[0], CARD.y + by[1], pointerType) as unknown as PointerEvent, card: CARD, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken"), ...(takes === undefined ? {} : { takes }), away, store });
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

// Regression (2026-12-24): a card carried out of the window by its corner was played on what stood near the edge.
it("goes home from outside the window, however near a place is, and though it may be let go anywhere", () => {
  Object.assign(win, { innerWidth: 1000, innerHeight: 760 });
  for (const kind of ["mouse", "touch"]) {
    expect(brought([4, 4], { x: 57, y: 200 }, kind), `${kind}, a pixel inside`).toEqual({ over: "left", drops: ["left"] });
    for (const away of [false, true]) expect(brought([4, 4], { x: 54, y: 200 }, kind, undefined, away), `${kind}, and two outside`).toEqual({ over: null, drops: [] });
  }
});

it("a place that would refuse it is none: it is over the next one that takes it, or over nothing", () => {
  expect(brought([4, 4], { x: 260, y: 200 }, "mouse", (t) => t === "left")).toEqual({ over: "left", drops: ["left"] });
  expect(brought([4, 4], { x: 330, y: 200 }, "mouse", (t) => t === "left").over).toBeNull();
});

// Regression (Last Train, 602 of 2026-12-24): the pointer was on a lit carriage and the card, gripped near its corner, was played on
// the ground its middle hung over. What it is over is the same before it is let go and as it is.
it("the open ground is everywhere else: with its middle there, the place that takes it under the pointer has it", () => {
  const on = [new El({ x: 0, y: 0, w: 1000, h: 540 }, { drop: "stage" }), ...PLACES, new El({ x: 0, y: 0, w: 1000, h: 540 }, { drop: "stage" })];
  // Its middle over the ground beside the places, the mouse that has it by its left side on the second of them.
  const beside = { x: 430, y: 200 }, high = { x: 325, y: 60 };
  for (const targets of [on.slice(0, -1), on.slice(1)]) {
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: (q: string) => (q.includes("hand") ? new El(HAND) : null), querySelectorAll: (q: string) => (q === "[data-drop]" ? targets : []) }));
    const all = () => true;
    expect(brought([4, 100], beside, "mouse", all)).toEqual({ over: "right", drops: ["right"] });
    expect(brought([60, 166], high, "touch", all)).toEqual({ over: "right", drops: ["right"] });
    expect(brought([116, 100], beside, "mouse", all), "the mouse on the ground too").toEqual({ over: "stage", drops: ["stage"] });
    expect(brought([4, 100], { x: 240, y: 200 }, "mouse", all), "between two places its own middle").toEqual({ over: "left", drops: ["left"] });
    expect(brought([4, 100], beside, "mouse", (t) => t !== "right"), "one that would refuse it never by the pointer").toEqual({ over: "stage", drops: ["stage"] });
    expect(brought([4, 100], beside, "mouse"), "nor where the drag does not say what takes it").toEqual({ over: "stage", drops: ["stage"] });
  }
});

// The press that plays it goes to what lies under the mouse: what is drawn has to come there, for the two to be one place.
it("taken up by a click it comes to the mouse by its middle, and is over what the mouse is over", () => {
  for (const by of TAKEN) {
    const store = new DragStore(), from = { x: CARD.x + by[0], y: CARD.y + by[1] };
    const stop = carry({ uid: 7, from: "hand", card: CARD, at: { clientX: from.x, clientY: from.y }, onLost: () => undefined, store });
    expect(heldAt(store.get()!), "it goes from where it lay").toEqual(CARD);
    for (const [x, over] of [[240, "left"], [260, "right"]] as const) {
      win.dispatchEvent(pointer("pointermove", x, 200, "mouse"));
      expect(store.get()?.over, `taken at ${by.join()}`).toBe(over);
      expect(middleOf(heldAt(store.get()!)), `taken at ${by.join()}`).toEqual({ x, y: 200 });
    }
    stop(false);
  }
});

/** A card that hangs over the finger that has it (a hand of names on a phone): 8 px over it, its middle 93 px. */
function hung(to: { readonly x: number; readonly y: number }) {
  const store = new DragStore(), drops: (string | null)[] = [], finger = { x: 460, y: 600 };
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", finger.x, finger.y, "touch") as unknown as PointerEvent, card: { x: finger.x - 60, y: finger.y - 178, w: 120, h: 170 }, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken"), store });
  win.dispatchEvent(pointer("pointermove", to.x, to.y, "touch"));
  const at = store.get();
  win.dispatchEvent(pointer("pointerup", to.x, to.y, "touch", 1000));
  return { over: at?.over ?? null, middle: at === null ? null : { x: at.x, y: at.y }, drops };
}

it("one that hangs clear of the finger is over what its middle is over, else over what the finger is at", () => {
  expect(hung({ x: 240, y: 340 })).toEqual({ over: "left", middle: { x: 240, y: 247 }, drops: ["left"] });
  PLACES.push(new El({ x: 700, y: 320, w: 150, h: 60 }, { drop: "low" }));
  try {
    // Its middle is 30 px over the low one's upper edge, as near as a near miss; on nothing itself, it is where the finger is.
    expect(hung({ x: 760, y: 350 }).over).toBe("low");
    // Over a place itself, it is there, whatever the finger covers.
    PLACES.push(new El({ x: 700, y: 200, w: 150, h: 100 }, { drop: "high" }));
    expect(hung({ x: 760, y: 350 }).over).toBe("high");
  } finally {
    PLACES.splice(3);
  }
});
