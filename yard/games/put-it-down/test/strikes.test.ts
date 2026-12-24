// The red squares of a turn's end strike the piano's front and stand before nobody: they stood on the lid, one on another, before her face and before whoever sat on the last place (a player, 12-24).

import { expect, test } from "vitest";
import { SQUARE, THICK, type Two, hangsAt, layIn, leaps, strikes, yOf } from "../fight/moves.ts";
import { landing } from "./landing.ts";

const PAGES = [layIn({ x: 16, y: 60, w: 1408, h: 430 }), layIn({ x: 16, y: 40, w: 1300, h: 454 })], ENDS = [0, 1] as const, half = SQUARE / 2;

test("one to four of them at either end stand side by side on its front, in from whoever holds it", () => {
  for (const l of PAGES) for (const e of ENDS) for (const n of [1, 2, 3, 4]) {
    const xs = strikes(l, e, n), inwards = xs.map((x) => (e === 0 ? x - l.x[0] : l.x[1] - x));
    expect(inwards.every((x, i) => x - half >= 24 && x + half < (l.x[1] - l.x[0]) / 2 && (i === 0 || x - inwards[i - 1]! >= SQUARE))).toBe(true);
  }
});
test("and none before whoever hangs there, or on his number", () => {
  for (const l of PAGES) for (const e of ENDS) {
    const f = landing([7, 7], [["keeper", -1, 172, e]]);
    f.who[0]!.hung = true;
    const mid = hangsAt(l, { who: f.who, h: [7, 7] }, f.who[0]!, () => [10, 190]).said!.x, taken: Two[] = [[mid - 36, mid + 36], e === 0 ? [mid + 36, mid + 100] : [mid - 100, mid - 36]];
    for (const x of strikes(l, e, 4, taken)) for (const [from, to] of taken) expect(x + half <= from || x - half >= to).toBe(true);
  }
});
test("on the way there they stay under her face, and under everybody on the lid", () => {
  for (const l of PAGES) for (const e of ENDS) for (const h of [0, 3, 8]) for (const [k, x1] of strikes(l, e, 4).entries()) for (let u = 0; u <= 1; u += 0.02) {
    // From where the row's red squares stand, at the very foot of the one who holds that end.
    const s = e === 0 ? 1 : -1, y1 = yOf(l, h) - THICK / 2, [x, y] = leaps([l.x[e] - s * (110 - 26 * k), l.floor + 25], [x1, y1], u);
    if ((x - l.x[e]) * s < 12 + half) expect(y - half).toBeGreaterThan(l.floor - (h === 0 ? 80 : 120));
    expect(y - half).toBeGreaterThanOrEqual(yOf(l, h) - THICK);
  }
});
