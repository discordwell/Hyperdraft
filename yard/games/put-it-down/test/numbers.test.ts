// The rule of the house: a number over a head is always whole, whatever stands beside it, over it or falls past it. Each of these was read wrong or not
// at all by somebody (12-23 and 12-24): "412 → 37" under the aunt's, "445 → 40" at the page's edge, a sum in another's number, a red square on whoever sits last.

import { expect, test } from "vitest";
import { SQUARE, hangsAt, layIn, strikes } from "../fight/moves.ts";
import { LEAST, PITCH, dotsIn, rowsIn } from "../fight/scales.ts";
import { type Box, type Falls, type Says, type Stood, boxOf, fallIn, standClear, talks } from "../fight/talks.ts";
import { landing } from "./landing.ts";

const MOST = 40;
const over = (a: Box, b: Box): boolean => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
const chance = (seed: number) => (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;

test("up to four on the lid, wherever they sit and however it hangs: nobody's words lie on another's, on the sign over the cage, or off the page", () => {
  const next = chance(7), bad: string[] = [];
  for (let n = 0; n < 400; n++) {
    const many = 2 + Math.floor(next() * 3), steep = (next() - 0.5) * 220, seats = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => next() - 0.5).slice(0, many).sort((a, b) => a - b);
    const all = seats.map((p, i): Says => ({ uid: `${i}`, x: 416 + p * 76, head: 130 + steep * (p / 8 - 0.5) + (next() - 0.5) * 60, w: 70 + next() * 80, h: 56 + (next() < 0.5 ? 0 : 47), from: 296, to: 1144 })), out = talks(all, MOST);
    const boxes = all.map((w) => boxOf(w, out.get(w.uid)!, MOST));
    for (const [i, b] of boxes.entries()) if (b[1] < MOST - 1 || boxes.some((o, k) => k > i && over(b, o))) bad.push(`${n}: ${i}`);
  }
  expect(bad).toEqual([]);
  for (const [sign, them, wide] of [[[1190, 96, 1384, 190], [["lunch", 1200, 200], ["boy", 1250, 260], ["widow", 1290, 190]], 70], [[1210, 96, 1420, 190], [["aunt", 1310, 250]], 130]] as const) {
    const [least] = sign, all = them.map(([uid, x, head]) => ({ uid, x, head, w: wide, h: 56, from: least - 20, to: 1384, ends: true }) as Says), out = talks(all, MOST, 1, [sign]), boxes = all.map((w) => boxOf(w, out.get(w.uid)!, MOST));
    for (const [i, b] of boxes.entries()) expect([b[0] >= least - 50, b[2] <= 1385, over(b, sign), boxes.some((o, k) => k > i && over(b, o))]).toEqual([true, true, false, false]);
  }
});

test("numbers that fall off several at once lie neither on each other nor on what stands there already, at the page's edge either", () => {
  const apart = (a: Stood, b: Stood): boolean => Math.abs(a.x - b.x) >= a.half + b.half || a.top + a.high <= b.top || b.top + b.high <= a.top, ends = [8, 1432] as const;
  const notice: Stood = { x: 720, top: 50, half: 210, high: 82 };
  for (const xs of [[600, 640], [30, 90], [1390, 1420], [600, 620, 660], [40, 60, 100, 130], [700, 778, 856, 934]]) for (const half of [20, 60]) for (const top of [60, 230]) {
    const stood = standClear(xs.map((his, i): Falls => ({ his, top: top + 20 * (i % 2), half, high: 90 })), [notice], ends, 50, 6);
    for (const [i, a] of stood.entries()) expect([a.x - a.half >= 7.9, a.x + a.half <= 1432.1, [notice, ...stood.slice(i + 1)].every((b) => apart(a, b))], `${xs} ${half} ${top}`).toEqual([true, true, true]);
  }
  for (const room of [{ x: 1214, w: 210, top: 200, h: 244 }, { x: 1094, w: 170, top: 76, h: 244 }]) {
    const mid = room.x + room.w / 2, at = fallIn([{ uid: "a", x: mid - 34, head: room.top + 52, n: 120, sum: "15 × 8" }, { uid: "b", x: mid + 34, head: room.top + 96, n: 24, sum: "8 × 3" }], room, 1), [a, b] = [at.get("a")!, at.get("b")!];
    expect([b.x - a.x > 0.9 * 3 * Math.min(a.size, b.size) / 2, a.top > room.top, b.top + b.size + b.small < room.top + room.h]).toEqual([true, true, true]);
  }
});

// With thirteen weights on each end what breaks lay on the other's row, on a phone first (12-28).
test("what is said under one end stands clear of what is said under the other, however much is carried, and as large as ever where little is", () => {
  for (const room of [775, 992]) for (let his = 5; his <= 19; his++) for (let hers = 5; hers <= 19; hers++) for (const sign of [0, 92]) {
    const { pitch, wide } = rowsIn(room, [{ n: his, sign }, { n: hers, sign: 92 }]);
    if (pitch > LEAST) expect(wide[0] + wide[1]).toBeLessThan(room);
    if (his + hers <= 17) expect(pitch).toBeGreaterThan(PITCH * 0.75);
  }
  expect(rowsIn(992, [{ n: 7, sign: 0 }, { n: 7, sign: 84 }]).pitch).toBe(PITCH);
  // And with a strength of 39 and 33, as one deck had it, both are there and add up.
  const [his, hers] = [39, 33].map((held) => dotsIn({ heavy: 3, held, full: 7 })) as [ReturnType<typeof dotsIn>, ReturnType<typeof dotsIn>], { wide } = rowsIn(775, [{ n: his.n, sign: 92 }, { n: hers.n, sign: 92 }]);
  expect([his.dots + his.more, hers.dots + hers.more, wide[0] + wide[1] < 775]).toEqual([39, 33, true]);
});
test("the red squares of a turn's end stand side by side, and on nobody's number", () => {
  const l = layIn({ x: 16, y: 60, w: 1408, h: 430 }), half = SQUARE / 2;
  for (const e of [0, 1] as const) {
    const f = landing([7, 7], [["keeper", -1, 172, e]]);
    f.who[0]!.hung = true;
    const mid = hangsAt(l, { who: f.who, h: [7, 7] }, f.who[0]!, () => [10, 190]).said!.x, xs = strikes(l, e, 4, [[mid - 36, mid + 36]]);
    for (const [i, x] of xs.entries()) expect([Math.abs(x - mid) >= half + 36, i === 0 || Math.abs(x - xs[i - 1]!) >= SQUARE]).toEqual([true, true]);
  }
});
