// The numbers that fall off them in the lift: under its lamps, and each by itself.

import { expect, test } from "vitest";
import { type Fell, type FellAt, type Falls, type Stood, fallIn, long, goesUp, standClear } from "../fight/talks.ts";

/** The cabin on a page of 1440, on one of 1280, and on a phone, where what is read is drawn larger: its lamps end at `top`. */
const ROOMS = [{ x: 1214, w: 210, top: 200, q: 1 }, { x: 1094, w: 170, top: 76, q: 1 }, { x: 900, w: 210, top: 90, q: 1.5 }] as const;
const TALL = 192, SHORT = 148, HIGH = 244;

// Of two who were hit there one number stood on the lamps, and its sum in the other number (a marker, 12-23).
test("two who are hit in the lift lose their numbers side by side, under the lamps and inside the cabin", () => {
  for (const { q, ...where } of ROOMS) for (const [n, sum] of [[8, "4 × 2"], [24, "8 × 3"], [120, "15 × 8"]] as const) {
    const room = { ...where, h: HIGH }, mid = room.x + room.w / 2, all: Fell[] = [{ uid: "a", x: mid - 34, head: room.top + HIGH - TALL, n, sum }, { uid: "b", x: mid + 34, head: room.top + HIGH - SHORT, n, sum }];
    const at = fallIn(all, room, q), [a, b] = [at.get("a")!, at.get("b")!];
    // The number or its sum, whichever is wider.
    const half = (o: FellAt): number => (Math.max((0.4 + 0.6 * String(n).length) * o.size, (1.12 + 0.6 * (sum.length - 3)) * o.small) + 7 * q) / 2;
    expect(a.x + half(a)).toBeLessThanOrEqual(b.x - half(b));
    for (const o of [a, b]) {
      expect(o.top).toBeGreaterThan(room.top);
      expect(o.top + o.size + o.small).toBeLessThan(room.top + HIGH);
      expect([o.x - half(o) >= room.x, o.x + half(o) <= room.x + room.w]).toEqual([true, true]);
      expect(o.size).toBeGreaterThan(24);
      expect(o.small).toBeGreaterThan(14);
    }
  }
});

const apart = (a: Stood, b: Stood): boolean => Math.abs(a.x - b.x) >= a.half + b.half || a.top + a.high <= b.top || b.top + b.high <= a.top;
const ENDS = [8, 1432] as const, LEAST = 50;
/** A number `n` that falls off one who stands at `his`, his head at `head`, with its sum under it or without. */
const fallsAt = (his: number, n: number, head = 330, sum = true): Falls => ((size) => ({ his, top: head - 6 - size - (sum ? 26 : 0), half: (long(n) * size + 8) / 2, high: size + (sum ? 26 : 0) }))(Math.min(66, 36 + n));

// Two of three digits, of two who stand close, ran into each other and lay on a face; then the fourth of four stood on the third (12-24).
test("numbers that fall off several at once never lie on each other, at the page's edge either, and stand near those they fell off", () => {
  for (const xs of [[600, 640], [30, 90], [1390, 1420], [600, 620, 660], [40, 60, 100, 130], [700, 778, 856, 934], [1180, 1240, 1300, 1360]]) for (const n of [8, 48, 124]) for (const head of [330, 150, 90]) {
    const stood = standClear(xs.map((x, i) => fallsAt(x, n, head + 20 * (i % 2))), [], ENDS, LEAST, 6), says = `${xs} -${n} ${head}`;
    for (const [i, a] of stood.entries()) {
      expect([a.x - a.half >= 7.9, a.x + a.half <= 1432.1, a.top >= LEAST], says).toEqual([true, true, true]);
      expect(Math.abs(a.x - xs[i]!), says).toBeLessThanOrEqual(4 * a.half);
      for (const b of stood.slice(i + 1)) expect(apart(a, b), says).toBe(true);
    }
  }
});
test("nor on one that fell off somebody else just before, nor on the notice that all have gone home", () => {
  // With no motion the notice came while the last number could still be read, and lay on it (12-24).
  const notice: Stood = { x: 720, top: 50, half: 210, high: 82 }, before: Stood = { x: 640, top: 200, half: 60, high: 92 };
  for (const x of [560, 640, 720, 800]) for (const head of [120, 200, 300]) for (const it of standClear([fallsAt(x, 124, head)], [notice, before], ENDS, LEAST, 6)) expect([x, head, apart(it, notice), apart(it, before)]).toEqual([x, head, true, true]);
});
test("the number before it makes room upwards, and stays where the bar would cover it, or another is: then the next stands beside it", () => {
  const first: Stood = { x: 700, top: 300, half: 50, high: 80 };
  expect(goesUp(first, 80, LEAST)?.top).toBe(212);
  expect(goesUp(first, 80, LEAST, [{ ...first, x: 760, top: 190 }])).toBeNull();
  const under = { ...first, top: 70 };
  expect(goesUp(under, 80, LEAST)).toBeNull();
  const [next] = standClear([{ his: 700, top: 70, half: 50, high: 80 }], [under], ENDS, LEAST, 6);
  expect([next!.top, Math.abs(next!.x - under.x) >= 100]).toEqual([70, true]);
});
