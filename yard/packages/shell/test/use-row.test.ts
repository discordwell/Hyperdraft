// A hand's row under a pointer that rests in it (ui/hand/use-row.ts). The owner, 2026-12-23: "Beast was particularly
// susceptible because I was constantly drawing cards."

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand } from "../src/ui/hand/lay.ts";
import type { MouseMove } from "../src/ui/hand/use-row.ts";
import { KeptRow, LEFT_MS, moved } from "../src/ui/hand/use-row.ts";

const LAY = { h: 218, w: 167, whole: 150 };
const ROOM = 1277;
const KEEPS = { room: { left: 0, right: ROOM }, wide: RAISED.w };
const uids = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i + 1);
const laid = (n: number): readonly HandSpot[] => layHand(n, ROOM, LAY);

let anew: ReturnType<typeof vi.fn<() => void>>;
let kept: KeptRow<HandSpot>;
beforeEach(() => {
  vi.useFakeTimers();
  anew = vi.fn<() => void>();
  kept = new KeptRow<HandSpot>(anew);
});
afterEach(() => void vi.useRealTimers());

describe("a row under a pointer", () => {
  it("is laid anew at every change while no pointer reads it, and the same hand twice is the same row", () => {
    expect(kept.lay(uids(5), laid(5), KEEPS).spots).toEqual(laid(5));
    const nine = kept.lay(uids(9), laid(9), KEEPS);
    expect(nine.spots).toEqual(laid(9));
    expect(kept.lay([...uids(9)], laid(9), { ...KEEPS })).toBe(nine);
    expect(kept.on).toBeNull();
  });

  it("keeps the card the pointer reads where it is while others come, and is laid anew half a second after it has left", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    for (const n of [8, 9, 10]) kept.lay(uids(n), laid(n), KEEPS);
    expect(kept.on).toBe(3);
    expect(kept.now.spots[2]!.x).toBe(laid(7)[2]!.x);
    kept.left();
    expect(kept.on).toBeNull();
    vi.advanceTimersByTime(LEFT_MS - 1);
    expect(kept.now.spots[2]!.x).toBe(laid(7)[2]!.x);
    expect(anew).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(kept.now.spots).toEqual(laid(10));
    expect(anew).toHaveBeenCalledTimes(1);
  });

  it("keeps it in a hand whose cards lie on a swell", () => {
    const swell = (n: number): readonly HandSpot[] => laid(n).map((s, i) => ({ ...s, y: (i * 7) % 10 }));
    kept.lay(uids(7), swell(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    for (const n of [8, 9, 10]) kept.lay(uids(n), swell(n), KEEPS);
    expect(kept.now.spots.map((s) => s.y)).toEqual(swell(10).map((s) => s.y));
    expect(kept.now.spots[2]!.x).toBe(laid(7)[2]!.x);
    expect(kept.under(laid(7)[2]!.x + 20)).toBe(3);
    expect(kept.under(kept.now.spots[5]!.x + 20)).toBe(6);
  });

  it("stays as it is when the pointer is back within that time", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    kept.lay(uids(8), laid(8), KEEPS);
    kept.left();
    vi.advanceTimersByTime(LEFT_MS - 100);
    kept.reads(4, kept.now.spots[3]!.x + 10);
    vi.advanceTimersByTime(5 * LEFT_MS);
    expect(kept.on).toBe(4);
    expect(kept.now.spots[2]!.x).toBe(laid(7)[2]!.x);
    expect(anew).not.toHaveBeenCalled();
  });

  it("is laid anew at once when a card is taken out of it by the pointer itself", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    kept.lay(uids(8), laid(8), KEEPS);
    kept.left(true);
    expect(kept.now.spots).toEqual(laid(8));
    expect(anew).not.toHaveBeenCalled();
  });

  it("reads the card that comes into the place of one played, and none after the last", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    const x = laid(7)[2]!.x + 80;
    kept.reads(3, x);
    const less = uids(7).filter((u) => u !== 3);
    kept.lay(less, laid(6), KEEPS);
    expect(kept.on).toBe(4);
    expect(kept.under(x)).toBe(4);
    kept.lay([1, 2, 4], laid(3), KEEPS);
    kept.lay([1, 2], laid(2), KEEPS);
    expect(kept.on).toBeNull();
  });

  it("reads nothing of a hand that is all new, and keeps nothing for it", () => {
    kept.lay(uids(5), laid(5), KEEPS);
    kept.reads(3, laid(5)[2]!.x + 80);
    kept.lay([11, 12, 13, 14, 15, 16], laid(6), KEEPS);
    expect(kept.on).toBeNull();
    expect(kept.now.spots).toEqual(laid(6));
    kept.lay([11, 12, 13, 14, 15, 16, 17], laid(7), KEEPS);
    expect(kept.now.spots).toEqual(laid(7));
  });

  it("is laid anew where the room for it has changed, as on a window made larger", () => {
    kept.lay(uids(9), laid(9), KEEPS);
    kept.reads(3, laid(9)[2]!.x + 40);
    const wide = layHand(9, 1500, LAY);
    expect(kept.lay(uids(9), wide, { ...KEEPS, room: { left: 0, right: 1500 } }).spots).toEqual(wide);
  });

  it("goes on from the card it was seen on, where that one stood aside for one raised by a key", () => {
    kept.lay(uids(9), laid(9), KEEPS);
    const s = laid(9)[6]!;
    // Seen 60 px to the right of its place, and the pointer came onto it there.
    const x = s.x + 60 + 50;
    kept.reads(7, x, -60);
    expect(kept.on).toBe(7);
    expect(kept.now.off).toBe(-60);
    expect(kept.under(x)).toBe(7);
    // The next card begins that far on too.
    expect(kept.under(s.x + 60 + s.inSight + 1)).toBe(8);
    kept.left();
    expect(kept.now.off).toBe(0);
  });

  it("reads a card at its place wherever on it, raised and larger than the place, the pointer is", () => {
    kept.lay(uids(9), laid(9), KEEPS);
    kept.reads(4, laid(9)[3]!.x - 40);
    expect(kept.under(laid(9)[3]!.x)).toBe(4);
    kept.lay(uids(10), laid(10), KEEPS);
    expect(kept.on).toBe(4);
    expect(kept.now.spots[3]!.x).toBe(laid(9)[3]!.x);
  });

  // Regression (ask mothlight, 2026-12-23): a quick pointer's last move landed on the face of the card read before, on its way home.
  it("says whose place a move came to, whichever card's face lay there", () => {
    kept.lay(uids(10), laid(10), KEEPS);
    const at = (i: number): number => laid(10)[i]!.x;
    kept.reads(2, at(1) + 40);
    expect(kept.whose(2, at(0) + 50)).toBe(1);
    expect(kept.whose(5, at(7) + 10)).toBe(8);
    expect(kept.whose(2, at(1) + 10)).toBe(2);
    // Past the row's ends it is the card that reaches there.
    expect(kept.whose(1, at(0) - 20)).toBe(1);
    expect(kept.whose(10, ROOM + 20)).toBe(10);
    // Of a card that has gone, and in a row that stands off from under the pointer.
    expect(kept.whose(99, at(3) + 10)).toBe(99);
    kept.reads(7, at(6) + 100, -60);
    expect(kept.whose(7, at(6) + 100)).toBe(7);
  });

  it("keeps the line the pointer is in of a hand that stands in two, and leaves the other to the game", () => {
    const two = (n: number): readonly HandSpot[] => [...layHand(Math.ceil(n / 2), ROOM, LAY), ...layHand(Math.floor(n / 2), ROOM, LAY).map((s) => ({ ...s, y: 230 }))];
    kept.lay(uids(10), two(10), KEEPS);
    const s = two(10)[6]!;
    kept.reads(7, s.x + 30);
    expect(kept.line).toMatchObject({ y: 230 });
    const now = kept.lay(uids(12), two(12), KEEPS);
    expect(kept.on).not.toBeNull();
    expect(kept.under(s.x + 30)).toBe(kept.on);
    expect(now.spots.slice(0, 6)).toEqual(two(12).slice(0, 6));
  });

  // The first of a game's jars, which stand past the hand's end, slid into the place of a hand that was put away (a film, 2026-12-23).
  it("leaves what stands beside the hand, and is far lower than a card, where the game has put it", () => {
    const jars: readonly HandSpot[] = [-2, 53, 108].map((y) => ({ x: 1400, y, w: 200, h: 50, narrow: false, inSight: 200 }));
    kept.lay([...uids(5), 91, 92, 93], [...laid(5), ...jars], KEEPS);
    kept.reads(5, laid(5)[4]!.x + 20);
    expect(kept.under(laid(5)[4]!.x + laid(5)[4]!.w + 20)).toBeNull();
    expect(kept.lay([91, 92, 93], jars, KEEPS).spots).toEqual(jars);
    kept.reads(92, 1410);
    expect(kept.under(1300)).toBeNull();
  });

  // A hand whose cards are raised each as large as its words need is raised less wide without the widest (a game's own hand, 2026-12-23).
  it("puts the next card under the pointer where one is played, however wide the others are raised", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    const x = laid(7)[2]!.x + 80;
    kept.reads(3, x);
    kept.lay([1, 2, 4, 5, 6, 7], laid(6), { ...KEEPS, wide: 200 });
    expect(kept.under(x)).toBe(4);
    expect(kept.now.spots[2]!.x).toBe(laid(7)[2]!.x);
  });

  // Three cards drawn covered the names of five (a film, 2026-12-23).
  it("covers no card of a hand whose cards cannot be covered as others come, and has the same one under the pointer", () => {
    const own = (n: number): readonly HandSpot[] => ((w) => Array.from({ length: n }, (_, i) => ({ x: Math.round(i * (w + 10)), y: 0, w: Math.floor(w), h: 254, narrow: true, inSight: Math.floor(w) })))((1000 - 60 - 10 * (n - 1)) / n);
    for (let at = 0; at < 7; at++) {
      kept = new KeptRow<HandSpot>(anew);
      const keeps = { room: { left: 0, right: 1000, tight: 10 }, wide: 160, gives: 1 }, x = own(7)[at]!.x + 60;
      kept.lay(uids(7), own(7), keeps);
      kept.reads(at + 1, x);
      const { spots } = kept.lay(uids(10), own(10), keeps);
      for (const [i, s] of spots.slice(1).entries()) expect(s.x).toBeGreaterThanOrEqual(spots[i]!.x + spots[i]!.w);
      expect(kept.under(x)).toBe(at + 1);
    }
  });

  // Regression (2026-12-23): from the eighth card on a game left less between two that go aside, that was taken for another
  // window, and the card under the pointer was let go.
  it("keeps that one though less is left between two cards that go aside from there on", () => {
    const side = (n: number): readonly HandSpot[] => layHand(n, ROOM, LAY).map((s, i) => ({ ...s, x: Math.round((ROOM * (i + 0.1)) / n), w: Math.round((ROOM * 0.8) / n), narrow: false, inSight: Math.round((ROOM * 0.8) / n) }));
    const x = side(7)[3]!.x + 90;
    kept.lay(uids(7), side(7), { room: { ...KEEPS.room, tight: 11 }, wide: 236, gives: 1 });
    kept.reads(4, x);
    kept.lay(uids(8), side(8), { room: { ...KEEPS.room, tight: 4 }, wide: 236, gives: 1 });
    expect(kept.on).toBe(4);
    for (const px of [x, x + 2, x + 6]) expect(kept.under(px), `${px - x} px on`).toBe(4);
  });

  it("nor as one is played and the others are laid anew each with another width", () => {
    const own = (wide: readonly number[]): readonly HandSpot[] => wide.map((w, i) => ({ x: wide.slice(0, i).reduce((a, b) => a + b + 10, 40), y: 0, w, h: 254, narrow: true, inSight: w }));
    const keeps = { room: { left: 0, right: 1000, tight: 10 }, wide: 180, gives: 1 }, was = own([90, 150, 110, 140, 100, 120]);
    for (let at = 0; at < 5; at++) {
      kept = new KeptRow<HandSpot>(anew);
      kept.lay(uids(6), was, keeps);
      kept.reads(at + 1, was[at]!.x + 60);
      const { spots } = kept.lay(uids(6).filter((u) => u !== at + 1), own([130, 100, 120, 90, 110]), keeps);
      for (const [i, s] of spots.slice(1).entries()) expect(s.x).toBeGreaterThanOrEqual(spots[i]!.x + spots[i]!.w);
      expect(kept.under(was[at]!.x + 60)).toBe(at + 2);
    }
  });

  it("is laid anew half a second after the pointer has left, though that goes on elsewhere meanwhile", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    kept.lay(uids(9), laid(9), KEEPS);
    for (let ms = 0; ms < LEFT_MS; ms += 100) {
      kept.left();
      expect(anew).not.toHaveBeenCalled();
      vi.advanceTimersByTime(100);
    }
    expect(kept.now.spots).toEqual(laid(9));
    expect(anew).toHaveBeenCalledTimes(1);
  });

  it("says nothing after it has been stopped", () => {
    kept.lay(uids(7), laid(7), KEEPS);
    kept.reads(3, laid(7)[2]!.x + 80);
    kept.lay(uids(8), laid(8), KEEPS);
    kept.left();
    kept.stop();
    vi.advanceTimersByTime(5 * LEFT_MS);
    expect(anew).not.toHaveBeenCalled();
  });
});

describe("a move of the mouse's own", () => {
  const move = (x: number, y: number, by: readonly [number, number] = [0, 0], type = "pointermove"): MouseMove & { readonly pointerType: string } => ({ type, pointerType: "mouse", clientX: x, clientY: y, movementX: by[0], movementY: by[1] });

  it("is told from one the browser sends where the page moved under it", () => {
    expect(moved(move(5, 5, [0, 0], "pointerenter"))).toBe(false);
    expect(moved(move(5, 5, [-1, 0], "pointerenter"))).toBe(true);
    expect(moved(move(5, 5, [0, 2]))).toBe(true);
  });

  // Regression (the kit's own look at a hand of fifteen, 2026-12-23): Chrome tells a page's first move with no way in it, and
  // the card the mouse had come to in one jump was not raised.
  it("is known by its place where the browser tells no way: the first on a page, and none that finds the mouse where it was", async () => {
    const hears: Partial<Record<string, (e: unknown) => void>> = {};
    vi.stubGlobal("window", { addEventListener: (event: string, f: (e: unknown) => void) => void (hears[event] = f) });
    vi.resetModules();
    try {
      const page = await import("../src/ui/hand/use-row.ts");
      const says = (e: ReturnType<typeof move>): boolean => {
        hears[e.type]?.(e);
        return page.moved(e);
      };
      expect(says(move(200, 600))).toBe(true);
      expect(says(move(200, 600))).toBe(false);
      expect(says(move(260, 600))).toBe(true);
      expect(says(move(260, 600, [0, 0], "pointerdown"))).toBe(false);
      expect(says(move(260, 600))).toBe(false);
      // A leave is said before the move it belongs to, and no way in it.
      expect(says(move(260, 600, [0, 0], "pointerleave"))).toBe(false);
      expect(says(move(260, 400, [0, 0], "pointerleave"))).toBe(true);
      expect(says({ ...move(260, 600, [0, 0], "pointerleave"), relatedTarget: null })).toBe(true);
    } finally {
      vi.unstubAllGlobals();
      vi.resetModules();
    }
  });
});
