// The frame of a card that names nobody, round the stage.

import { describe, expect, it } from "vitest";
import { runsOf } from "../../src/encounter/RoomFrame.tsx";
import type { Rect } from "../../src/shared/layout/screens.ts";

const frame: Rect = { x: 10, y: 100, w: 1700, h: 500 };
/** Whether a piece of the frame, as thick as it is drawn, touches a box. */
const on = (r: Rect) => runsOf(frame, [r], 1).filter((s) => s.x1 - 5 < r.x + r.w && s.x2 + 5 > r.x && s.y1 - 5 < r.y + r.h && s.y2 + 5 > r.y);

// Regression (played on a desk, 2026-12-24): it ran through the men's signs and boxes.
describe("the room's frame", () => {
  it("is whole where nothing stands, and broken round every sign and box that stands on one of its sides", () => {
    expect(runsOf(frame, [{ x: 400, y: 200, w: 200, h: 200 }], 1)).toHaveLength(4);
    const boxes: Rect[] = [{ x: 900, y: 80, w: 120, h: 50 }, { x: 960, y: 90, w: 200, h: 30 }, { x: 0, y: 300, w: 180, h: 60 }, { x: 1600, y: 560, w: 200, h: 90 }, { x: 600, y: 590, w: 250, h: 60 }];
    for (const b of boxes) expect(on(b)).toEqual([]);
    const runs = runsOf(frame, boxes, 1);
    for (const b of boxes) expect(runs.filter((s) => s.x1 < b.x + b.w && s.x2 > b.x && s.y1 < b.y + b.h && s.y2 > b.y)).toEqual([]);
    // Two that lie on one another leave one gap: left of them and right of them on the top side.
    expect(runs.filter((s) => s.y1 === 100 && s.y2 === 100).map((s) => [s.x1, s.x2])).toEqual([[10, 891], [1169, 1710]]);
  });

  it("draws no crumb between two that stand close", () => {
    expect(runsOf(frame, [{ x: 10, y: 90, w: 800, h: 30 }, { x: 840, y: 90, w: 900, h: 30 }], 1).filter((s) => s.y1 === 100 && s.y2 === 100)).toEqual([]);
  });
});
