// A finger held on a card of the hand (ui/hand/finger.ts): along the row it reads each card it passes, and up out of the
// row it takes the card it read last along it, or the one it held if it went straight out.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { READ_MS, readByFinger, rowAt } from "../src/ui/hand/finger.ts";
import { DragStore, cancelDrags, startDrag } from "../src/ui/drag.ts";
import { tips } from "../src/ui/Tip.tsx";

/** Four cards of a phone's row, 100 px each from x = 0, their tops at 300 and their feet at 350. */
const CARDS = [11, 12, 13, 14] as const;

let win: EventTarget;
beforeEach(() => {
  win = new EventTarget();
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] }));
  vi.useFakeTimers();
});
afterEach(() => {
  cancelDrags();
  vi.useRealTimers();
  tips.clear();
  vi.unstubAllGlobals();
});

/** A finger held on a card, at its middle, that then goes through `way`: with `atOnce` it does not stand first, and `onHold` reads by the hold itself. */
function held(way: readonly (readonly [x: number, y: number])[], uid: (typeof CARDS)[number] = 12, how: "atOnce" | "onHold" | null = null) {
  const from = 50 + 100 * CARDS.indexOf(uid);
  const said: { read: (number | null)[]; lifted: number | null } = { read: [], lifted: null };
  const at = (type: string, x: number, y: number) => Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType: "touch", button: 0, clientX: x, clientY: y }) as unknown as PointerEvent;
  readByFinger({
    event: { pointerId: 1, clientX: from, clientY: 330, timeStamp: performance.now() } as PointerEvent,
    uid,
    under: (x) => CARDS[Math.max(0, Math.min(3, Math.floor(x / 100)))]!,
    row: () => ({ top: 300, bottom: 350 }),
    read: (uid) => said.read.push(uid),
    lift: (uid) => (said.lifted = uid),
    atOnce: how === "atOnce",
    onHold: how === "onHold",
  });
  if (how !== "atOnce") vi.advanceTimersByTime(READ_MS + 200);
  let [x, y]: readonly [number, number] = [from, 330];
  for (const [tx, ty] of way) {
    // A finger's moves come a few px apart.
    const n = Math.ceil(Math.hypot(tx - x, ty - y) / 5);
    for (let i = 1; i <= n; i++) win.dispatchEvent(at("pointermove", x + ((tx - x) * i) / n, y + ((ty - y) * i) / n));
    [x, y] = [tx, ty];
  }
  return said;
}

describe("a finger held on a card of the hand", () => {
  // Regression (a player's look, 2026-12-22): it lifted the card the finger crossed last on its way out of the row.
  it("carries that card up out of the row, though it crosses its neighbour on the way", () => {
    for (const to of [[290, 280], [10, 280], [340, 250], [150, 200]] as const) {
      const said = held([to]);
      expect(said.lifted, `${to}`).toBe(12);
      expect(said.read.filter((r) => r !== 12 && r !== null), `${to}`).toEqual([]);
    }
  });

  it("carries that card straight to a place far along and hardly above the row", () => {
    for (const to of [[-100, 280], [-200, 290], [0, 270]] as const) expect(held([to], 14).lifted, `${to}`).toBe(14);
  });

  it("reads each card it passes along the row, a finger's drift up or down with it, and then lifts the one read last", () => {
    expect(held([[350, 322]]).read).toEqual([12, 13, 14]);
    expect(held([[20, 345]]).read).toEqual([12, 11]);
    const said = held([[250, 326], [280, 250]]);
    expect(said.read).toEqual([12, 13, null]);
    expect(said.lifted).toBe(13);
  });

  // Regression (looked at by finger, 2026-12-23): in a game that reads its cards in a low sheet of its own, a finger that
  // stood still opened an explanation as high as the page over them all.
  it("reads the card as it stands there, where the game has a look of its own, and from there as any", () => {
    expect(held([]).read).toEqual([]);
    expect(held([], 12, "onHold").read).toEqual([12]);
    expect(held([[350, 322]], 12, "onHold").read).toEqual([12, 13, 14]);
    expect(held([[150, 200]], 12, "onHold").lifted).toBe(12);
  });

  it("goes on reading after it went up a little within the row", () => {
    expect(held([[155, 318], [350, 318]]).read).toEqual([12, 13, 14]);
  });
});

describe("a finger's hold on a page too busy to run its timer", () => {
  /** A finger pressed at 0 on the second card whose first move is heard at once, made `ms` later; `many`: the moves that one stands for. */
  const moves = (ms: number, many?: readonly (readonly [ms: number, x: number])[]) => {
    const read: (number | null)[] = [];
    const at = (type: string, x: number, ms: number) => Object.defineProperty(Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType: "touch", button: 0, clientX: x, clientY: 330 }), "timeStamp", { value: performance.now() + ms }) as unknown as PointerEvent;
    const press = at("pointerdown", 150, 0);
    readByFinger({ event: press, uid: 12, under: (x) => CARDS[Math.floor(x / 100)]!, row: () => ({ top: 300, bottom: 350 }), read: (uid) => read.push(uid), lift: () => undefined });
    const drags = new DragStore();
    startDrag({ uid: 12, from: "hand", event: press, card: { x: 100, y: 300, w: 100, h: 50 }, blocked: () => false, onDrop: () => "none", store: drags });
    const move = at("pointermove", 230, ms);
    if (many !== undefined) Object.assign(move, { getCoalescedEvents: () => many.map(([ms, x]) => at("pointermove", x, ms)) });
    win.dispatchEvent(move);
    const dragged = drags.get()?.uid ?? null;
    win.dispatchEvent(at("pointermove", 260, ms + 16));
    return { read, dragged };
  };

  // Regression (a game's lead, filmed at 844 by 390, 2026-12-23): it had stood 450 ms, and the card was dragged.
  it("goes by the finger's own clock: one that stood out its time reads, one that went before drags", () => {
    expect(moves(450)).toEqual({ read: [12, 13], dragged: null });
    expect(moves(READ_MS - 60)).toEqual({ read: [], dragged: 12 });
  });

  it("goes by when the finger first went, where many moves are heard as one", () => {
    expect(moves(500, [[80, 158], [300, 200], [500, 230]])).toEqual({ read: [], dragged: 12 });
    expect(moves(500, [[80, 152], [440, 158], [500, 230]])).toEqual({ read: [12, 13], dragged: null });
  });
});

describe("a finger that slides along a hand read at once", () => {
  it("reads each card it passes, and takes none of them along the row", () => {
    const said = held([[350, 322], [20, 335]], 12, "atOnce");
    expect(said.read).toEqual([12, 13, 14, 13, 12, 11]);
    expect(said.lifted).toBeNull();
  });

  // Regression (played by a machine by finger at 1024 by 768, 2026-12-24): the card was drawn anew under the finger, and the browser made no click.
  it("draws nothing anew under a tap that slips on its card, and reads the next one it comes to however near", () => {
    expect(held([[159, 332]], 12, "atOnce").read).toEqual([]);
    expect(held([[141, 325]], 12, "atOnce").read).toEqual([]);
    expect(held([[168, 330]], 12, "atOnce").read).toEqual([12]);
    expect(held([[195, 330], [205, 330]], 12, "atOnce").read).toEqual([12, 13]);
  });

  it("takes the card that is up once it goes out of the row by its top", () => {
    expect(held([[150, 280]], 12, "atOnce").lifted).toBe(12);
    const said = held([[350, 326], [380, 250]], 11, "atOnce");
    expect(said.read).toEqual([11, 12, 13, 14, null]);
    expect(said.lifted).toBe(14);
  });
});

describe("the row a finger is in", () => {
  const card = (uid: number, top: number, tall: number) => ({ uid, top, bottom: top + tall });
  const at = (cards: readonly ReturnType<typeof card>[], y: number) => rowAt(cards, y).map((c) => c.uid);

  it("is the one it is over, in a hand that stands in two", () => {
    const two = [card(1, 200, 60), card(2, 200, 60), card(3, 266, 60), card(4, 266, 60)];
    expect(at(two, 210)).toEqual([1, 2]);
    expect(at(two, 258)).toEqual([1, 2]);
    expect(at(two, 270)).toEqual([3, 4]);
    expect(at(two, 325)).toEqual([3, 4]);
  });

  it("is the whole hand in one row, with a card held up out of it", () => {
    const one = [card(1, 200, 150), card(2, 160, 150), card(3, 206, 150)];
    for (const y of [170, 210, 300, 345]) expect(at(one, y), `at ${y}`).toEqual([1, 2, 3]);
    expect(at([], 100)).toEqual([]);
  });
});
