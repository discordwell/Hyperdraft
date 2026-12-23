// The numbers of blocks (numbers.tsx): their sizes as asked for, and that none lies over the page's own or over another.

import { describe, expect, it } from "vitest";
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { digitsTall, numberSize, standsAt } from "../numbers.tsx";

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
});
