// What is held goes by its own middle (ui/drag.ts `heldAt`; the owner, 2026-12-24, for every game in which something is
// carried): "The thing's own middle decides the place, never the spot at which it was taken. It can be taken by any part of
// it that is drawn." A card of the hand taken by its head was over the table while all of it still lay in the hand, and one
// taken by a corner landed beside the place it covered.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { DragState } from "../src/ui/drag.ts";
import { cancelDrags, carry, DragStore, drawnAt, heldAt, middleOf, pointerFor, startDrag } from "../src/ui/drag.ts";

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

it("one that hangs clear of the finger is in the hand for as long as the finger is", () => {
  PLACES.push(new El({ x: 100, y: 420, w: 400, h: 100 }, { drop: "over the hand" }));
  try {
    expect(hung({ x: 300, y: 570 })).toMatchObject({ over: null, middle: { x: 300, y: 477 } });
    expect(hung({ x: 300, y: 550 }).over).toBe("over the hand");
  } finally {
    PLACES.splice(3);
  }
});

it("goes on by its middle after the window changed its size, with the mouse where it was", () => {
  const frames: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (fn: () => void) => frames.push(fn));
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
  const lying = Object.assign(new El(CARD), { offsetWidth: 60, offsetHeight: 85, getAttribute: () => "hand", closest: () => null });
  const page = document as unknown as { querySelectorAll: (q: string) => readonly unknown[] };
  page.querySelectorAll = (q) => (q === "[data-drop]" ? PLACES : [lying]);
  const store = new DragStore();
  startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", CARD.x + 108, CARD.y + 153, "mouse") as unknown as PointerEvent, card: CARD, blocked: () => false, onDrop: () => "taken", store });
  win.dispatchEvent(pointer("pointermove", 288, 268, "mouse"));
  expect(store.get()).toMatchObject({ x: 240, y: 200, w: 120, h: 170, over: "left" });
  win.dispatchEvent(new Event("resize"));
  for (const fn of frames) fn();
  // Half as large and held nine tenths down it still: its middle is half as far from the mouse, and over the next place.
  expect(store.get()).toMatchObject({ x: 264, y: 234, w: 60, h: 85, over: "right" });
  cancelDrags();
});

it("drawn at another size over a place, it is drawn about that middle, or hung over it", () => {
  for (const [x, y] of TAKEN) {
    const held: DragState = { uid: 7, from: "hand", x: 180 + x, y: 115 + y, grab: { x, y }, w: 120, h: 170, over: null };
    expect(heldAt(drawnAt(held, null))).toEqual({ x: 180, y: 115, w: 120, h: 170 });
    expect(heldAt(drawnAt(held, { w: 60, h: 80 }))).toEqual({ x: 210, y: 160, w: 60, h: 80 });
    expect(heldAt(drawnAt(held, { w: 60, h: 80, above: 20 }))).toEqual({ x: 210, y: 100, w: 60, h: 80 });
  }
});

it("tells a script that drags where the pointer has to be, by mouse and with a card that hangs clear of a finger, and an arrow's head", () => {
  const goes = (card: Box, press: { x: number; y: number }, pointerType: string, aims: boolean, to: { x: number; y: number }): string | null => {
    const store = new DragStore();
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", press.x, press.y, pointerType) as unknown as PointerEvent, card, blocked: () => false, aims, onDrop: () => "taken", store });
    win.dispatchEvent(pointer("pointermove", 480, 480, pointerType));
    const p = pointerFor(store.get()!, to);
    win.dispatchEvent(pointer("pointermove", p.x, p.y, pointerType));
    const { over } = store.get()!;
    cancelDrags();
    return over;
  };
  const [right, small] = [middleOf(PLACES[1]!.box), middleOf(PLACES[2]!.box)];
  for (const [x, y] of TAKEN) {
    expect(goes(CARD, { x: CARD.x + x, y: CARD.y + y }, "mouse", false, { x: right.x + 70, y: right.y })).toBe("right");
    expect(goes(CARD, { x: CARD.x + x, y: CARD.y + y }, "mouse", false, small), "a place that goes by the pointer").toBe("small");
  }
  const press = { x: 460, y: 700 }, above: Box = { x: 412, y: 550, w: 96, h: 134 };
  expect(goes(above, press, "touch", false, { x: 175, y: 280 })).toBe("left");
  for (const by of ["touch", "mouse"]) expect(goes(CARD, press, by, true, right)).toBe("right");
});
