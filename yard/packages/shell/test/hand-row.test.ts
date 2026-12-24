// The manners of a hand of cards (src/ui/hand/lay.ts, row.ts), asked for by the owner for every game (2026-12-23): in a hand
// of nine the raised card lay over both its neighbours, some cards showed whole and some half, and a card drawn moved
// another one under the pointer.

import { describe, expect, it } from "vitest";
import type { HandSpot } from "../src/ui/hand/lay.ts";
import { RAISED, layHand, reachOf } from "../src/ui/hand/lay.ts";
import type { Row, Strip } from "../src/ui/hand/row.ts";
import { answers, goAside, inSight, placeAt, standAside, stays } from "../src/ui/hand/row.ts";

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

  it("has the cards side by side with their words while there is room, and covers them all alike after that", () => {
    expect(layHand(8, 1277, LAY)[0]).toMatchObject({ narrow: false, w: 150, inSight: 150 });
    expect(layHand(9, 1277, LAY)[0]).toMatchObject({ narrow: true, w: 167, inSight: 126 });
    expect(layHand(12, 1277, LAY)[0]).toMatchObject({ narrow: true, w: 167, inSight: 88 });
    expect(layHand(12, 1052, LAY)[0]!.inSight).toBeGreaterThanOrEqual(60);
  });

  // Regression (a lead's look at a hand, 2026-12-23): what a page keeps its tooltips clear of was the row alone, and a card's
  // words lay on the corners of the cards that lean beside it.
  it("takes as much of the page as its cards do, the corners of those that lean among it", () => {
    const row = { x: 100, y: 600, w: 1277, h: 218 };
    const spots = layHand(8, row.w, LAY);
    expect(reachOf(row, spots)).toEqual(row);
    // A card 150 by 218 that leans 4 degrees has its upper corner 5 px over its place.
    const leans = reachOf(row, spots.map((s, i) => ({ ...s, lean: i === 2 ? -4 : 0 })));
    expect([Math.round(leans.y), Math.round(leans.y + leans.h)]).toEqual([595, 823]);
    expect(reachOf(row, spots.map((s) => ({ ...s, y: -12 }))).y).toBe(588);
  });

  // Told by a lead (2026-12-23): at eight and nine cards side by side the others showed less while one was raised.
  it("has room beside whole cards for one of them to be larger than the rest", () => {
    for (const gap of [2, 4, 10])
      for (let room = 700; room <= 1500; room += 13)
        for (let n = 2; n <= 12; n++) {
          const row = layHand(n, room, { h: 218, w: 167, whole: 120, gap });
          if (row[0]!.narrow) continue;
          each(row, (s, at) => {
            const { w, by } = goAside(row, at, RAISED.w, within(room));
            expect(w, `${n} in ${room}, ${gap} apart`).toBeGreaterThanOrEqual(Math.min(RAISED.w, s.w * 1.2));
            const ends = row.map((c, i) => (i === at ? 0 : c.x + by[i]! + c.w)).concat(row.map((c, i) => (i === at ? 0 : -(c.x + by[i]!))));
            expect(Math.max(...ends), `${n} in ${room}, ${gap} apart`).toBeLessThanOrEqual(room + 0.5);
          });
        }
  });

  // Asked by a lead (2026-12-23) whose whole cards are half as wide again as its covered ones: a covered one that wide leaves less of each in sight.
  it("draws covered cards as narrow as the game says, whole ones as before, and more of each is in sight", () => {
    const [wide, own] = [{ h: 306, w: 228, whole: 148, gap: 12 }, { h: 306, w: 228, whole: 148, gap: 12, covered: 148 }];
    for (const room of [800, 1052, 1277])
      for (const n of [3, 5, 8, 10, 12]) {
        const [a, b] = [layHand(n, room, wide), layHand(n, room, own)];
        if (!a[0]!.narrow) expect(b).toEqual(a);
        else {
          expect(b[0]!.w, `${n} in ${room}`).toBeLessThanOrEqual(148);
          expect(b[0]!.inSight, `${n} in ${room}`).toBeGreaterThanOrEqual(a[0]!.inSight);
        }
      }
    expect([layHand(8, 1052, wide)[0]!.inSight, layHand(8, 1052, own)[0]!.inSight]).toEqual([100, 113]);
  });

  it("keeps the width for the cards where a raised one is shown over the row", () => {
    expect(layHand(8, 700, { ...LAY, w: 130, raised: 0 })[0]!.inSight).toBe(81);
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

  it("answers for half of what stands between two cards", () => {
    const row = [{ x: 100, w: 50 }, { x: 170, w: 90 }];
    expect([99, 100, 159, 160, 259, 260].map((x) => placeAt(row, x))).toEqual([null, 0, 0, 1, 1, null]);
    expect(placeAt([], 10)).toBeNull();
  });

  it("says from where to where each place answers", () => {
    const row = [{ x: 100, w: 50 }, { x: 170, w: 90 }, { x: 200, w: 90 }];
    expect(row.map((_, i) => answers(row, i))).toEqual([{ from: 100, to: 160 }, { from: 160, to: 200 }, { from: 200, to: 290 }]);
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

  it("is as large as it is asked to be where the lay kept its room, and larger than in the row wherever there is any", () => {
    for (const room of ROOMS)
      for (const n of COUNTS) {
        const row = layHand(n, room, LAY);
        each(row, (s, at) => {
          const { w } = goAside(row, at, RAISED.w, within(room));
          if (s.narrow) expect(w).toBe(RAISED.w);
          else expect(w).toBeGreaterThan(s.w * 1.2);
        });
      }
  });

  it("moves nobody who is not in its way", () => {
    const row = [0, 1, 2, 3].map((i) => ({ x: 100 + i * 180, w: 150 }));
    const { by } = goAside(row, 1, 200, within(1000));
    expect(by).toEqual([0, 0, 0, 0]);
    // Pushed on by the one beside it only as far as the room between them does not take it.
    expect(goAside(row, 1, 260, within(1000)).by).toEqual([-29, 0, 29, 3]);
  });

  it("leaves as much between two cards that have to go aside as the game says", () => {
    const row = [0, 1, 2, 3].map((i) => ({ x: 100 + i * 170, w: 150 }));
    const gaps = (tight?: number): readonly number[] => {
      const room = { ...within(1000), ...(tight === undefined ? {} : { tight }) };
      const { x, w, by } = goAside(row, 1, 260, room);
      const at = row.map((s, i) => s.x + by[i]!);
      return [x - at[0]! - 150, at[2]! - x - w, at[3]! - at[2]! - 150];
    };
    expect(gaps()).toEqual([4, 4, 4]);
    expect(gaps(11)).toEqual([11, 11, 11]);
    // Never more than stood between them.
    expect(gaps(30)).toEqual([20, 20, 20]);
  });

  it("is gone aside for where a game has put it, by nobody it does not reach", () => {
    const row = [0, 1, 2, 3].map((i) => ({ x: 100 + i * 170, w: 150 }));
    expect(standAside(row, 1, { x: 270, w: 150 }, within(1000))).toEqual([0, 0, 0, 0]);
    expect(standAside(row, 1, { x: 300, w: 160 }, within(1000))).toEqual([0, 0, 24, 8]);
    expect(standAside(row, 1, { x: 200, w: 200 }, within(1000))).toEqual([-54, 0, 0, 0]);
  });

  it("stands over a pointer that is no longer on its place, and the others go aside for it there", () => {
    const row = layHand(9, 1277, LAY);
    const at = goAside(row, 3, RAISED.w, within(1277));
    expect(goAside(row, 3, RAISED.w, within(1277), row[3]!.x + 40)).toEqual(at);
    const off = goAside(row, 3, RAISED.w, within(1277), row[3]!.x - 70);
    expect(off.x).toBeLessThanOrEqual(row[3]!.x - 70);
    expect(off.x + off.w).toBeGreaterThan(row[3]!.x - 70);
    // They have no room for all they showed there, so they all show less, and alike.
    const [a, b, c] = [0, 1, 2].map((i) => Math.round(row[i]!.x + off.by[i]!)) as [number, number, number];
    expect(Math.abs(off.x - c - (c - b))).toBeLessThanOrEqual(1);
    expect(Math.abs(c - b - (b - a))).toBeLessThanOrEqual(1);
    expect(Math.abs(a)).toBe(0);
  });

  it("has the others give alike in a row that kept no room for it", () => {
    const row = [0, 1, 2, 3].map((i) => ({ x: i * 100, w: 100 }));
    const { x, w, by } = goAside(row, 1, 220, within(400));
    // Larger than in the row, and no more than that.
    expect([Math.round(x), w]).toEqual([90, 120]);
    // The last one lies under nobody, so it cannot show less: it stands whole at the row's end.
    expect(row.map((s, i) => Math.round(s.x + by[i]!))).toEqual([0, 100, 210, 300]);
    // Unless a game needs it wider, for its words: then they give that much more, alike still.
    const words = goAside(row, 1, 160, within(400), undefined, 160);
    expect([Math.round(words.x), words.w]).toEqual([70, 160]);
    expect(row.map((s, i) => Math.round(s.x + words.by[i]!))).toEqual([0, 100, 230, 300]);
  });
});

describe("the card under the pointer while cards come and go", () => {
  const uids = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
  const lay = (room: number, of: readonly number[]): Row<HandSpot> => ({ uids: of, spots: layHand(of.length, room, LAY) });
  const under = (row: Row<Strip>, x: number): number | null => {
    const at = placeAt(row.spots, x + (row.off ?? 0));
    return at === null ? null : (row.uids[at] ?? null);
  };
  const xOf = (row: Row<Strip>, uid: number): number => row.spots[row.uids.indexOf(uid)]!.x;
  const kept = (was: Row<HandSpot>, room: number, of: readonly number[], x: number) => stays(was, lay(room, of), x, { room: within(room), wide: RAISED.w });
  /** Points of a place: near its ends and its middle. */
  const points = (row: Row<Strip>, at: number): readonly number[] => [0.04, 0.5, 0.95].map((k) => row.spots[at]!.x + k * inSight(row.spots, at));
  /** The row is in its room, and the card under the pointer is raised over it with all the others in sight. */
  const holds = (row: Row<Strip>, uid: number, room: number, says: string): void => {
    expect(row.spots[0]!.x, says).toBeGreaterThanOrEqual(0);
    expect(row.spots.at(-1)!.x + row.spots.at(-1)!.w, says).toBeLessThanOrEqual(room);
    expect(goAside(row.spots, row.uids.indexOf(uid), RAISED.w, within(room)).w, says).toBeGreaterThan(190);
  };

  it("stays there when another one is played, and nobody past it but closes up", () => {
    for (const room of ROOMS)
      for (const n of [3, 5, 8, 9, 12]) {
        const was = lay(room, uids(n));
        for (let at = 0; at < n; at++)
          for (const x of points(was, at))
            for (let gone = 0; gone < n; gone++) {
              if (gone === at) continue;
              const now = kept(was, room, was.uids.filter((_, i) => i !== gone), x);
              const says = `${n} in ${room}: on ${at}, without ${gone}`;
              expect(under(now, x), says).toBe(was.uids[at]);
              // Those between it and the one that went, and those on its other side, stand where they stood.
              for (const uid of was.uids.filter((_, i) => (gone > at ? i < gone : i > gone))) expect(xOf(now, uid), says).toBe(xOf(was, uid));
            }
      }
  });

  it("stays there when one is drawn, and the raised card is over the pointer still wherever there is room for one more past it", () => {
    for (const room of ROOMS)
      for (const n of [3, 5, 7, 8, 9, 11]) {
        const was = lay(room, uids(n));
        for (let at = 0; at < n; at++)
          for (const x of points(was, at)) {
            const now = kept(was, room, uids(n + 1), x);
            const says = `${n} in ${room}: on ${at} at ${x}`;
            expect(under(now, x), says).toBe(was.uids[at]);
            holds(now, was.uids[at]!, room, says);
            const raised = goAside(now.spots, at, RAISED.w, within(room));
            if (at < n - 2) expect(raised.x <= x && x <= raised.x + raised.w, says).toBe(true);
          }
      }
  });

  it("has nobody before it move in a full row: those after it make room for the one that comes", () => {
    let row = lay(1277, uids(9));
    const [was, x] = [row, row.spots[4]!.x + 60];
    for (const n of [10, 11, 12]) {
      row = kept(row, 1277, uids(n), x);
      expect(row.spots.slice(0, 5).map((s) => s.x), `${n}`).toEqual(was.spots.slice(0, 5).map((s) => s.x));
      expect(row.off ?? 0).toBe(0);
      const after = row.spots.slice(5, -1).map((s) => s.inSight);
      expect(Math.max(...after) - Math.min(...after), `${n}`).toBeLessThanOrEqual(1);
      expect(Math.min(...after), `${n}`).toBeGreaterThanOrEqual(56);
      holds(row, 5, 1277, `${n}`);
    }
  });

  // Told by a lead (2026-12-23): in a full row the card pointed at left the pointer in about one draw of six.
  it("hardly ever goes from under the pointer in a full row: one that comes stands narrower before the row gives way", () => {
    for (const room of ROOMS) {
      let [all, gone] = [0, 0];
      for (let n = 5; n <= 11; n++) {
        const was = lay(room, uids(n));
        for (let x = was.spots[0]!.x; x < was.spots.at(-1)!.x + was.spots.at(-1)!.w; x += 3) {
          const at = placeAt(was.spots, x)!, now = kept(was, room, uids(n + 1), x);
          expect(under(now, x)).toBe(was.uids[at]);
          all++;
          if (Math.abs(now.spots[at]!.x - was.spots[at]!.x) > 1) gone++;
          for (const s of now.spots) expect(s.inSight, `${n + 1} in ${room}, on ${at} at ${x}`).toBeGreaterThanOrEqual(40);
        }
      }
      expect(gone / all, `${room}`).toBeLessThan(0.06);
    }
  });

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

  // Told by a lead (2026-12-23): where the last one had come narrower, the card pointed at reached 26 px out past it once the
  // pointer had gone on to its neighbour, and past the row's end.
  it("has none out past a last one that stands narrower, and each comes up as large as it would whole", () => {
    let narrow = 0;
    for (const room of [660, ...ROOMS])
      for (const n of [5, 6, 8, 9, 11]) {
        const was = lay(room, uids(n));
        each(was.uids, (_, at) => {
          for (const x of points(was, at)) {
            const now = kept(was, room, uids(n + 1), x), end = now.spots.at(-1)!;
            if (!end.narrow && now.spots.every((s) => !s.narrow)) continue;
            if (end.full !== undefined) narrow++;
            const says = `one to ${n} in ${room}: on ${at} at ${Math.round(x)}`;
            each(now.spots, (s, i) => {
              expect(s.x + s.w, says).toBeLessThanOrEqual(end.x + end.w);
              expect(s.full ?? s.w, says).toBe(was.spots[0]!.w);
              const { w, by } = goAside(now.spots, i, RAISED.w, within(room));
              expect(w, `${says}, ${i} up`).toBeGreaterThanOrEqual(1.2 * was.spots[0]!.w);
              each(now.spots, (o, k) => k > i && expect(o.x + by[k]! + o.w, `${says}, ${i} up`).toBeLessThanOrEqual(room + 0.5));
            });
          }
        });
      }
    expect(narrow).toBeGreaterThan(100);
  });

  it("is laid as wide as the others again, that card, once the pointer has gone, and as wide as the row has room for when the next one comes", () => {
    const was = lay(1277, uids(9));
    const x = was.spots[7]!.x + 60;
    const one = kept(was, 1277, uids(10), x);
    expect(one.spots.at(-1)).toMatchObject({ narrow: true });
    expect(one.spots.at(-1)!.w).toBeLessThan(167);
    const two = kept(one, 1277, uids(11), x);
    expect(two.spots[9]!.w).toBeGreaterThan(two.spots[9]!.inSight);
    expect(two.spots[9]!.x + two.spots[9]!.w).toBe(two.spots[10]!.x + two.spots[10]!.w);
    expect(under(two, x)).toBe(8);
    expect(kept(two, 1277, uids(11), -20).spots.map((s) => s.w)).toEqual(uids(11).map(() => 167));
  });

  it("gives its place to the next one when it is played itself, and to nobody when it was the last", () => {
    const was = lay(1277, uids(9));
    const x = was.spots[4]!.x + 30;
    const now = kept(was, 1277, [1, 2, 3, 4, 6, 7, 8, 9], x);
    expect(under(now, x)).toBe(6);
    // The row opens no wider while the pointer is in it.
    expect(now.spots.map((s) => [s.x, s.narrow])).toEqual(was.spots.slice(0, 8).map((s) => [s.x, true]));
    const less = kept(was, 1277, uids(8), was.spots[8]!.x + 40);
    expect(less.spots.map((s) => s.x)).toEqual(was.spots.slice(0, 8).map((s) => s.x));
  });

  it("has its words still while others make room, and a card that is covered has none", () => {
    const was = lay(1277, uids(7));
    const now = kept(was, 1277, uids(8), was.spots[2]!.x + 90);
    expect(now.spots.slice(0, 3)).toEqual(was.spots.slice(0, 3));
    expect(now.spots.slice(3).map((s) => s.narrow)).toEqual([true, true, true, true, false]);
    for (const s of now.spots) expect(s.narrow).toBe(s.inSight < s.w);
  });

  // Told by a lead (a judge's film, 2026-12-24): seven whole cards, two more drawn, and in one frame all nine showed no word,
  // though nine have room for theirs.
  describe("of a game whose cards are read narrower than they are mostly drawn", () => {
    const WIDE = 244;
    const swell = (n: number, room: number): Row<HandSpot> => ({ uids: uids(n), spots: layHand(n, room, { h: 262, w: 200, whole: 88, gap: n > 8 ? 6 : n > 6 ? 8 : 14, raised: WIDE }) });
    const to = (was: Row<HandSpot>, of: readonly number[], room: number, x: number) => stays(was, { uids: of, spots: swell(of.length, room).spots }, x, { room: within(room), wide: WIDE });
    const whole = (row: Row<HandSpot>): boolean => row.spots.every((s, i) => !s.narrow && s.w >= 88 && inSight(row.spots, i) === s.w);
    /** The card at `x`, where it lies and where it is raised, and that the others show all of themselves beside it. */
    const raised = (row: Row<HandSpot>, room: number, x: number, says: string): number => {
      const at = row.uids.indexOf(under(row, x)!), { x: from, w, by } = goAside(row.spots, at, WIDE, within(room), x);
      const now = row.spots.map((s, i) => (i === at ? { x: from, w } : { x: s.x + by[i]!, w: s.w }));
      each(now.slice(1), (s, i) => expect(s.x - now[i]!.x - now[i]!.w, says).toBeGreaterThanOrEqual(-0.5));
      expect([now[0]!.x >= -0.5, now.at(-1)!.x + now.at(-1)!.w <= room + 0.5, from <= x && x < from + w], says).toEqual([true, true, true]);
      return from;
    };

    it("has every card keep its words as two are drawn, and the one under the pointer its place", () => {
      const was = swell(7, 1180), x = was.spots[2]!.x + 80, now = to(was, uids(9), 1180, x);
      expect(swell(9, 1180).spots.every((s) => !s.narrow)).toBe(true);
      expect(whole(now)).toBe(true);
      expect(now.spots[2]).toMatchObject({ x: was.spots[2]!.x, w: was.spots[2]!.w });
      expect(raised(now, 1180, x, "nine")).toBeCloseTo(raised(was, 1180, x, "seven"), 0);
    });

    it("keeps its place for it, and lays it over nobody's words, wherever the pointer rests", () => {
      let [kept, all] = [0, 0];
      for (const room of [900, 1180, 1277])
        for (const n of [4, 5, 6, 7, 8])
          for (const more of [1, 2]) {
            const was = swell(n, room);
            if (swell(n + more, room).spots[0]!.narrow) continue;
            each(was.uids, (uid, at) => {
              for (const x of points(was, at)) {
                const now = to(was, uids(n + more), room, x), says = `${more} to ${n} in ${room}: on ${at} at ${Math.round(x)}`;
                expect(under(now, x), says).toBe(uid);
                all++;
                if (!whole(now)) continue;
                kept++;
                expect(now.spots[at]!.x, says).toBe(was.spots[at]!.x);
                // Raised it goes along over its place at the most.
                expect(Math.abs(raised(now, room, x, says) - raised(was, room, x, says)), says).toBeLessThanOrEqual(25);
              }
            });
          }
      expect(kept / all).toBeGreaterThan(0.6);
    });

    it("keeps them so while cards are drawn one by one and played, and opens no wider before the pointer has gone", () => {
      let row = swell(7, 1180);
      const x = row.spots[2]!.x + 80, place = row.spots[2]!.x;
      for (const of of [uids(8), uids(9), [1, 2, 3, 4, 5, 6, 8, 9], [1, 2, 4, 5, 6, 8, 9], [1, 2, 4, 5, 6, 8, 9, 10], [2, 4, 5, 6, 8, 9, 10]]) {
        const [was, came] = [row, of.some((uid) => !row.uids.includes(uid))];
        row = to(row, of, 1180, x);
        expect(whole(row), `${of}`).toBe(true);
        raised(row, 1180, x, `${of}`);
        if (of.includes(1)) expect(row.spots[2]!.x, `${of}`).toBe(place);
        const w = (of: Row<HandSpot>, uid: number): number => of.spots[of.uids.indexOf(uid)]!.w;
        if (!came) for (const uid of of.slice(3)) expect(w(row, uid), `${uid} of ${of}`).toBeLessThanOrEqual(w(was, uid));
      }
      // The last one played from under the pointer leaves the others where they are.
      const [last, end] = [row.spots.at(-1)!, row.uids.slice(0, -1)];
      const less = to(row, end, 1180, last.x + last.w / 2);
      expect(less.spots.map((s) => [s.x, s.w, s.narrow])).toEqual(row.spots.slice(0, -1).map((s) => [s.x, s.w, false]));
      expect(under(less, last.x + last.w / 2)).toBeNull();
      expect(to(row, end, 1180, -20).spots).toEqual(swell(end.length, 1180).spots);
    });
  });

  it("stands still as the cards of a hand come one by one into a row laid for all of them, and one taken back comes to its old place", () => {
    const [x, places] = [layHand(9, 1277, LAY)[3]!.x + 50, layHand(9, 1277, LAY)];
    let row: Row<HandSpot> = { uids: uids(4), spots: places };
    for (const n of [5, 6, 7, 8, 9]) {
      row = stays(row, { uids: uids(n), spots: places }, x, { room: within(1277), wide: RAISED.w });
      expect(row.spots.map((s) => s.x), `${n}`).toEqual(places.map((s) => s.x));
    }
    const less = kept(row, 1277, [1, 2, 3, 4, 5, 7, 8, 9], x);
    const back = kept(less, 1277, uids(9), x);
    expect(back.spots.map((s) => s.x)).toEqual(places.map((s) => s.x));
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

  it("holds in a hand that sorts itself, and in one of cards of many widths", () => {
    const was = lay(1277, [1, 3, 5, 7]);
    const x = was.spots[1]!.x + 20;
    expect(under(kept(was, 1277, [1, 2, 3, 4, 5, 7], x), x)).toBe(3);
    const wide = new Map(uids(9).map((u) => [u, 70 + ((u * 37) % 60)] as const));
    const own = (of: readonly number[]): Row<Strip> => {
      let at = (1000 - of.reduce((a, u) => a + wide.get(u)! + 14, -14)) / 2;
      return { uids: of, spots: of.map((u) => ({ x: Math.round((at += wide.get(u)! + 14) - wide.get(u)! - 14), w: wide.get(u)! })) };
    };
    const hand = own([1, 2, 3, 4, 5]);
    for (let at = 0; at < 5; at++)
      for (const p of points(hand, at)) {
        const now = stays(hand, own([1, 2, 3, 4, 5, 6]), p, { room: within(1000), wide: 170 });
        expect(under(now, p)).toBe(hand.uids[at]);
        expect(now.spots.map((s) => s.w)).toEqual([1, 2, 3, 4, 5, 6].map((u) => wide.get(u)));
        expect(now.spots.slice(0, 5).map((s) => s.x)).toEqual(hand.spots.map((s) => s.x));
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

  it("is laid anew when nothing of it is left, or the pointer is on none of it", () => {
    const [was, now] = [lay(1277, uids(5)), lay(1277, [11, 12, 13])];
    expect(stays(was, now, was.spots[2]!.x + 5, { room: within(1277), wide: RAISED.w })).toBe(now);
    expect(kept(was, 1277, uids(4), was.spots[0]!.x - 20).spots).toEqual(layHand(4, 1277, LAY));
  });
});
