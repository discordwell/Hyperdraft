// A tooltip kept clear of the parts of the page a game names (ui/Tip.tsx `placeTip`, `data-tip-clear`; ask T7-tip-clear:
// at 1024 by 768 the hand's end cards' tooltips stood over the pen's count and the draw pile their own forecast changes).

import { describe, expect, it } from "vitest";
import { drawnAs, placeTip } from "../src/ui/Tip.tsx";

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
});

describe("the upgrade a held card shows, in a game that sets its size", () => {
  it("is drawn as large as the card stands on the page, whatever the window's scale, and never smaller than it is laid out", () => {
    expect(drawnAs({ w: 168 }, 336, 1)).toBe(2);
    expect(drawnAs({ w: 168 }, 336, 2)).toBe(1);
    expect(drawnAs({ w: 168 }, 120, 1)).toBe(1);
  });
});
