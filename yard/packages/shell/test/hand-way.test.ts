// The arithmetic of a hand's moves (ui/hand/way.ts): a card moved to where it was seen, and the cards that make way for one
// shown large. What a page does with it is seen in two browsers (gfx/input/hand-moves.touch.spec.ts).

import { describe, expect, it } from "vitest";
import type { Pose, Span } from "../src/ui/hand/way.ts";
import { isSeen, makeWay, shiftTo } from "../src/ui/hand/way.ts";

const pose = (x: number, more: Partial<Pose> = {}): Pose => ({ x, y: 100, scale: 1, turn: 0, w: 120, h: 180, arm: { x: 0, y: -90 }, ...more });
/** Where a pose's middle is seen under a shift on top of its own, about its own point. */
const under = (p: Pose, by: ReturnType<typeof shiftTo>): readonly [number, number] => {
  const [c, s] = [Math.cos(by.turn) * by.scale, Math.sin(by.turn) * by.scale];
  return [p.x - p.arm.x + by.x + c * p.arm.x - s * p.arm.y, p.y - p.arm.y + by.y + s * p.arm.x + c * p.arm.y];
};

describe("a card moved to where it was seen", () => {
  it("has its middle there, turned and scaled as it was, whatever point it turns about", () => {
    for (const was of [pose(300), pose(300, { y: 80, scale: 0.75, turn: -0.2 }), pose(300, { scale: 1.2, turn: 0.1 })]) {
      const now = pose(420, { turn: 0.05 });
      const by = shiftTo(was, now);
      const [x, y] = under(now, by);
      expect(x).toBeCloseTo(was.x, 6);
      expect(y).toBeCloseTo(was.y, 6);
      expect(by.scale * now.scale).toBeCloseTo(was.scale, 6);
      expect(by.turn + now.turn).toBeCloseTo(was.turn, 6);
    }
  });

  it("keeps its print where it is laid out in another shape, and is not moved for a page's rounding", () => {
    // Twice as wide and half as high: the same card in another shape.
    expect(shiftTo(pose(300, { w: 100, h: 200 }), pose(300, { w: 200, h: 100 })).scale).toBeCloseTo(1, 6);
    expect(isSeen(shiftTo(pose(300.6), pose(300)))).toBe(false);
    expect(isSeen(shiftTo(pose(303), pose(300)))).toBe(true);
  });
});

describe("the cards beside one shown large", () => {
  /** Five cards 120 wide at a pitch of 60 from 0: each lies over half of the one before it. */
  const row: readonly Span[] = [0, 1, 2, 3, 4].map((i) => ({ left: 60 * i, right: 60 * i + 120 }));
  const ways = (at: number, large: Span, room: Span, most = 0.4) => makeWay(row, at, large, room, most);
  const WIDE = { left: -200, right: 700 };

  it("stand aside as far as they are covered, to a share of their own width, and each after them less", () => {
    const out = ways(2, { left: 90, right: 210 }, WIDE);
    expect(out[2]).toBe(0);
    // It covers 30 px of the card after it, and 30 px of what is seen of the one before it.
    expect(out[3]).toBeCloseTo(30, 6);
    expect(out[1]).toBeCloseTo(-30, 6);
    expect(out[4]!).toBeGreaterThan(0);
    expect(out[4]!).toBeLessThan(out[3]!);
    expect(out[0]!).toBeLessThan(0);
    expect(out[0]!).toBeGreaterThan(out[1]!);
    expect(ways(2, { left: 0, right: 400 }, WIDE)[3]).toBeCloseTo(48, 6);
  });

  it("never past the end of the row, nor over more than half of what a neighbour shows", () => {
    const right = 60 * 4 + 120;
    const out = ways(1, { left: 0, right: 330 }, { left: 0, right });
    expect(out[4]).toBe(0);
    for (let i = 2; i < 5; i++) {
      const [a, b] = [row[i - 1]!.left + out[i - 1]!, row[i]!.left + out[i]!];
      if (i > 2) expect(b - a).toBeGreaterThanOrEqual(30 - 1e-6);
    }
    expect(ways(9, { left: 0, right: 10 }, WIDE)).toEqual([0, 0, 0, 0, 0]);
    expect(makeWay([{ left: 0, right: 120 }], 0, { left: -40, right: 160 }, WIDE, 0.4)).toEqual([0]);
  });
});
