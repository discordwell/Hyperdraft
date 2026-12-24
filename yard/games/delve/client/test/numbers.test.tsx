// The numbers of blocks (numbers.tsx): their sizes as asked for, and that none lies over the page's own or over another.

import { describe, expect, it, vi } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { NumberSaid } from "../../../../packages/shell/src/stage/fx/numbers.ts";
import { digitsTall, numberSize, numbers, standsAt, standsOn } from "../numbers.tsx";
import { HERO } from "../shape.tsx";

const WREN = 284;
const meets = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the numbers of blocks", () => {
  it("stand 28 px tall for 5, 50 for 18 and 80 for 30 at 1728 by 934, and as large a part of Wren on a phone", () => {
    expect([5, 18, 30].map((n) => Math.round(digitsTall("hit", n, WREN)))).toEqual([28, 50, 80]);
    expect(digitsTall("hit", 30, 87) / 87).toBeCloseTo(80 / WREN, 1);
    expect(digitsTall("hit", 2, 87)).toBeGreaterThanOrEqual(14);
  });

  it("stand over the wound, the next beside the one that stands, and higher where the page has something of its own", () => {
    const room: Rect = { x: 4, y: 40, w: 1657, h: 820 }, wound = { x: 216, y: 252 }, plate: Rect = { x: 84, y: 440, w: 214, h: 66 };
    const size = numberSize("hit", 17, digitsTall("hit", 17, WREN)), first = standsAt(size, wound, room, [plate], [], 250), next = standsAt(size, wound, room, [plate], [first], 250), third = standsAt(size, wound, room, [plate], [first, next], 250);
    expect(first.x + first.w / 2).toBeCloseTo(wound.x);
    expect(next.y).toBe(first.y);
    expect([meets(first, next), meets(first, third), meets(next, third)]).toEqual([false, false, false]);
    const low = standsAt(size, { x: 216, y: 430 }, room, [plate], [], 250);
    expect(meets(low, plate)).toBe(false);
    expect(low.y).toBeLessThan(430 - size.h / 2);
  });

  // Regression (filmed, 2026-12-24): a -284 off the Gas Toad stood over Wren, for beside its -63 the next free place was hers.
  it("stand over the figure that was struck: the second of two blows above the first, and in its place where there is no room", () => {
    const room: Rect = { x: 4, y: 40, w: 1657, h: 820 }, big = (n: number) => numberSize("hit", n, digitsTall("hit", n, WREN));
    const on = { x: 1060, y: 227, w: 420 }, over = (r: Rect) => r.x + r.w / 2 > on.x - on.w / 2 && r.x + r.w / 2 < on.x + on.w / 2;
    const first = standsOn(big(63), on, room, [], [], []), back = { x: first.x + first.w * 0.15, y: first.y + first.h * 0.3, w: first.w * 0.7, h: first.h * 0.7 };
    const second = standsOn(big(284), on, room, [], [], [back]);
    expect([over(second), meets(second, back), second.y + second.h < back.y]).toEqual([true, false, true]);
    expect(second.x + second.w / 2).toBeCloseTo(on.x);
    const low = { ...room, y: 100 }, only = standsOn(big(284), on, low, [], [], [back]);
    expect([only.x + only.w / 2, only.y + only.h / 2].map(Math.round)).toEqual([on.x, on.y]);
    // Two small ones stand beside each other over somebody as wide as this.
    const five = standsOn(big(5), on, room, [], [], []), next = standsOn(big(5), on, room, [], [], [five]);
    expect([next.y, meets(five, next), over(next)]).toEqual([five.y, false, true]);
  });

  // Regression (filmed, 2026-12-24): the second -110 her Guard held stood over the King, beside the first.
  it("stand over her as well where her Guard held the blow, one above the other", () => {
    vi.stubGlobal("CSS", { escape: (s: string) => s });
    vi.stubGlobal("document", { querySelectorAll: () => [] });
    const said: NumberSaid = { who: HERO, of: "blocked", n: 110, at: { x: 400, y: 520 } }, first = numbers.place(said, [])!, second = numbers.place(said, [{ ...first, who: HERO, of: "blocked" }])!;
    expect([Math.round(second.x), second.y + second.h < first.y]).toEqual([Math.round(first.x), true]);
  });
});
