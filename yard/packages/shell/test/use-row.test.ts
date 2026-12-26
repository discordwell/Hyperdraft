// A hand's row under a pointer that rests in it (ui/hand/use-row.ts). The owner, 2026-12-23: "Beast was particularly
// susceptible because I was constantly drawing cards."

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand } from "../src/ui/hand/lay.ts";
import type { MouseMove } from "../src/ui/hand/use-row.ts";
import { KeptRow, LEFT_MS } from "../src/ui/hand/use-row.ts";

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
});

describe("a move of the mouse's own", () => {
  const move = (x: number, y: number, by: readonly [number, number] = [0, 0], type = "pointermove"): MouseMove & { readonly pointerType: string } => ({ type, pointerType: "mouse", clientX: x, clientY: y, movementX: by[0], movementY: by[1] });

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
