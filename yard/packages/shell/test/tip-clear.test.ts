// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { placeTip } from "../src/ui/Tip.tsx";

const ROOM = { w: 1024, h: 768 };
const TIP = { w: 240, h: 60 };

describe("a tooltip's place", () => {
  it("stands above its anchor, centred, where nothing is kept clear", () => {
    expect(placeTip({ x: 500, y: 600, w: 100, h: 140 }, TIP, ROOM)).toEqual({ x: 430, y: 532 });
  });

  it("stands beside its anchor where that is asked and a side has room, and above it where none has", () => {
    expect(placeTip({ x: 300, y: 300, w: 100, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 408, y: 340 });
    expect(placeTip({ x: 100, y: 300, w: 800, h: 140 }, TIP, ROOM, [], true)).toEqual({ x: 380, y: 232 });
  });

  it("leans away from a part kept clear, and covers none of it", () => {
    const count = { x: 400, y: 520, w: 120, h: 40 };
    const at = placeTip({ x: 500, y: 600, w: 100, h: 140 }, TIP, ROOM, [count]);
    const covers = at.x < count.x + count.w && count.x < at.x + TIP.w && at.y < count.y + count.h && count.y < at.y + TIP.h;
    expect(covers).toBe(false);
    expect(at).not.toEqual({ x: 430, y: 532 });
  });

  // Regression (last-train, 2026-12-21): the words of the fight's second button, at the page's right edge under a foe's
  // plate, stood over the plate, whose number after the turn is what the button changes, or over the button below it.
  it("stands beside its anchor where above covers a part kept clear, before it covers what stands below", () => {
    const plate = { x: 700, y: 480, w: 300, h: 60 };
    const anchor = { x: 860, y: 560, w: 150, h: 50 };
    const at = placeTip(anchor, { w: 260, h: 120 }, ROOM, [plate]);
    expect(at).toEqual({ x: anchor.x - 8 - 260, y: anchor.y });
  });
});
