// The manners of a hand of cards (src/ui/hand/lay.ts, row.ts), asked for by the owner for every game (2026-12-23): in a hand
// of nine the raised card lay over both its neighbours, some cards showed whole and some half, and a card drawn moved
// another one under the pointer.

import { describe, expect, it } from "vitest";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand } from "../src/ui/hand/lay.ts";
import type { Row, Strip } from "../src/ui/hand/row.ts";
import { answers, goAside, inSight, placeAt, stays } from "../src/ui/hand/row.ts";

const LAY = { h: 218, w: 167, whole: 150 };
/** The rows of a window 1728 wide, of one 1440 wide, and one with more room than it needs. */
const ROOMS = [1277, 1052, 1500] as const;
const COUNTS = [2, 5, 8, 10, 12] as const;
const within = (room: number) => ({ left: 0, right: room });
const each = <T,>(row: readonly T[], f: (s: T, i: number) => void) => row.forEach(f);
/** Every hand here: the shell's lay at each room and count, and a hand of cards as wide as their words. */
const uneven = (n: number, room: number): readonly Strip[] => {
  const ws = Array.from({ length: n }, (_, i) => 70 + ((i * 37) % 60));
  let x = (room - ws.reduce((a, w) => a + w + 14, -14)) / 2;
  return ws.map((w) => ({ x: Math.round((x += w + 14) - w - 14), w }));
};
const HANDS = ROOMS.flatMap((room) => COUNTS.flatMap((n) => [{ room, n, row: layHand(n, room, LAY) as readonly Strip[] }, ...(n < 10 ? [{ room, n, row: uneven(n, room) }] : [])]));

describe("how a hand lies", () => {
  it("shows the same width of every card, and words on all of them or on none", () => {
    for (const room of ROOMS)
      for (const n of COUNTS) {
        const row = layHand(n, room, LAY);
        expect(row).toHaveLength(n);
        expect(new Set(row.map((s) => s.narrow)).size).toBe(1);
        expect(new Set(row.map((s) => s.w)).size).toBe(1);
        expect(new Set(row.slice(0, -1).map((s) => s.inSight)).size).toBe(1);
        expect(new Set(row.slice(1).map((s, i) => s.x - row[i]!.x)).size).toBe(1);
        expect(row[0]!.x).toBeGreaterThanOrEqual(0);
        expect(row.at(-1)!.x + row.at(-1)!.w).toBeLessThanOrEqual(room);
      }
  });

  it("stays in its row however many there are, and shows their names for as long as it can", () => {
    for (const room of [560, 900, 1277])
      for (let n = 1; n <= 40; n++) {
        const row = layHand(n, room, LAY);
        expect(row[0]!.x, `${n} in ${room}`).toBeGreaterThanOrEqual(0);
        expect(row.at(-1)!.x + row.at(-1)!.w, `${n} in ${room}`).toBeLessThanOrEqual(room);
        if ((n - 1) * 60 + 72 <= room) for (const s of row) expect(s.inSight, `${n} in ${room}`).toBeGreaterThanOrEqual(60);
      }
  });
});

describe("whose place the pointer is on", () => {
  it("goes card by card along the hand, without a gap, and the same back", () => {
    for (const { room, row } of HANDS) {
      const seen: number[] = [];
      for (let x = 0; x <= room; x++) {
        const at = placeAt(row, x);
        const inside = x >= row[0]!.x && x < row.at(-1)!.x + row.at(-1)!.w;
        expect(at !== null).toBe(inside);
        if (at !== null && seen.at(-1) !== at) seen.push(at);
      }
      expect(seen).toEqual(row.map((_, i) => i));
    }
  });
});

describe("a raised card", () => {
  it("is whole over its own place, lies over nothing the others show, and costs none of them any of it", () => {
    for (const { room, row } of HANDS)
      each(row, (_, at) => {
        const { x, w, by } = goAside(row, at, RAISED.w, within(room));
        const says = `${row.length} in ${room}, the ${at}th`;
        // The pointer that raised it is on it.
        expect(x, says).toBeLessThanOrEqual(row[at]!.x);
        expect(x + w, says).toBeGreaterThanOrEqual(row[at]!.x + inSight(row, at));
        const now = row.map((s, i) => ({ x: s.x + by[i]!, w: s.w }));
        each(now, (s, i) => {
          if (i === at) return expect(by[i]).toBe(0);
          const strip = { from: s.x, to: s.x + inSight(row, i) };
          expect(strip.from, says).toBeGreaterThanOrEqual(-0.5);
          expect(strip.to, says).toBeLessThanOrEqual(room + 0.5);
          if (i < at) expect(strip.to, says).toBeLessThanOrEqual((i === at - 1 ? x : now[i + 1]!.x) + 0.5);
          else expect(strip.from, says).toBeGreaterThanOrEqual((i === at + 1 ? x + w : now[i - 1]!.x + inSight(row, i - 1)) - 0.5);
        });
      });
  });
});

describe("the card under the pointer while cards come and go", () => {
  const uids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  const lay = (room: number, of: readonly number[]): Row<HandSpot> => ({ uids: of, spots: layHand(of.length, room, LAY) });
  const under = (row: Row<Strip>, x: number): number | null => {
    const at = placeAt(row.spots, x + (row.off ?? 0));
    return at === null ? null : (row.uids[at] ?? null);
  };
  const kept = (was: Row<HandSpot>, room: number, of: readonly number[], x: number) => stays(was, lay(room, of), x, { room: within(room), wide: RAISED.w });
  /** Points of a place: near its ends and its middle. */
  const points = (row: Row<Strip>, at: number): readonly number[] => [0.04, 0.5, 0.95].map((k) => row.spots[at]!.x + k * inSight(row.spots, at));
  /** The row is in its room, and the card under the pointer is raised over it with all the others in sight. */
  const holds = (row: Row<Strip>, uid: number, room: number, says: string): void => {
    expect(row.spots[0]!.x, says).toBeGreaterThanOrEqual(0);
    expect(row.spots.at(-1)!.x + row.spots.at(-1)!.w, says).toBeLessThanOrEqual(room);
    expect(goAside(row.spots, row.uids.indexOf(uid), RAISED.w, within(room)).w, says).toBeGreaterThan(190);
  };

  // Told by a lead (2026-12-23): of two drawn at once the first stood whole under the last one, and was seen 92 px past the
  // row's end; and with one drawn, the last one was 4 px past it while the card pointed at was raised.
  it("has no card past the row's end, however many come at once, at rest and beside the raised one", () => {
    const six: Row<HandSpot> = { uids: uids(6), spots: Array.from({ length: 6 }, (_, i) => ({ x: 49 + i * 182, y: 0, w: 172, h: 218, narrow: false, inSight: 172 })) };
    const hands = [{ room: 1180, was: six }, ...ROOMS.flatMap((room) => [3, 5, 6, 7, 8, 10].map((n) => ({ room, was: lay(room, uids(n)) })))];
    for (const { room, was } of hands)
      for (const more of [1, 2, 3])
        each(was.uids, (uid, at) => {
          for (const x of points(was, at)) {
            const now = kept(was, room, uids(was.uids.length + more), x);
            const says = `${more} to ${was.uids.length} in ${room}: on ${at} at ${Math.round(x)}`;
            expect(under(now, x), says).toBe(uid);
            for (const s of now.spots.slice(at + 1)) expect(s.x + s.w, says).toBeLessThanOrEqual(room);
            const { by } = goAside(now.spots, at, RAISED.w, within(room));
            each(now.spots, (s, i) => {
              if (i === at) return;
              expect(s.x + by[i]!, says).toBeGreaterThanOrEqual(-0.5);
              expect(s.x + by[i]! + s.w, says).toBeLessThanOrEqual(room + (i < at ? s.w - s.inSight : 0) + 0.5);
            });
          }
        });
  });

  it("stays there through a whole turn of drawing and playing", () => {
    for (const room of [1277, 1052]) {
      let row = lay(room, uids(5));
      const x = row.spots[2]!.x + 60;
      for (const [i, next] of [uids(6), uids(7), uids(8), uids(9), uids(10), [1, 2, 3, 4, 5, 7, 8, 9, 10], [2, 3, 4, 5, 7, 8, 9, 10], [2, 3, 4, 5, 7, 8, 9, 10, 11], [2, 3, 4, 5, 7, 8, 9, 10, 11, 12]].entries()) {
        row = kept(row, room, next, x);
        expect(under(row, x), `step ${i}`).toBe(3);
        holds(row, 3, room, `step ${i}`);
      }
    }
  });

  // Regression (2026-12-23): in a hand that stands in the middle of its room the middle of the third of five cards is the end
  // of the third of six, so one was drawn, the mouse stirred by a px, and the next card was up.
  it("has the pointer as deep in it as it was, or a quarter of the way through its place, so that it takes more than a stir to leave it", () => {
    const deep = (was: Row<Strip>, now: Row<Strip>, x: number, says: string): void => {
      const uid = under(was, x)!, [had, has] = [answers(was.spots, was.uids.indexOf(uid)), answers(now.spots, now.uids.indexOf(uid))];
      const [at, quarter] = [x + (now.off ?? 0), (has.to - has.from) / 4];
      expect(at - has.from, says).toBeGreaterThanOrEqual(Math.min(quarter, x - had.from) - 1e-6);
      expect(has.to - at, says).toBeGreaterThanOrEqual(Math.min(quarter, had.to - x) - 1e-6);
    };
    // Cards that cannot be covered, side by side about the middle of 1000 px.
    const side = (n: number): Row<Strip> => {
      const step = Math.min(204, 1010 / n);
      return { uids: uids(n), spots: uids(n).map((_, i) => ({ x: Math.round(500 + (i - n / 2) * step), w: Math.round(step - 22) })) };
    };
    const five = stays(side(5), side(6), 500, { room: { ...within(1000), tight: 11 }, wide: 236, gives: 1 });
    expect(five.spots).toEqual(side(6).spots);
    for (const x of [500, 501, 510, 490]) expect(under(five, x), `at ${x}`).toBe(3);
    for (const n of [3, 5, 6, 7, 8])
      for (const more of [1, 2, 3])
        each(uids(n), (_, at) => {
          for (const x of points(side(n), at)) deep(side(n), stays(side(n), side(n + more), x, { room: { ...within(1000), tight: 11 }, wide: 236, gives: 1 }), x, `${more} to ${n}, on ${at} at ${Math.round(x)}`);
        });
    for (const room of ROOMS)
      for (const n of [5, 7, 8, 9, 11]) each(uids(n), (_, at) => points(lay(room, uids(n)), at).forEach((x) => deep(lay(room, uids(n)), kept(lay(room, uids(n)), room, uids(n + 1), x), x, `one to ${n} in ${room}, on ${at} at ${Math.round(x)}`)));
  });
});
