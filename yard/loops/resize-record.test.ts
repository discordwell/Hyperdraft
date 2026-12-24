// The resize sweep's three tests (resize-record.ts): a box that jumps, a frame drawn blank, and a layout that differs from
// a fresh page's.

import { describe, expect, it } from "vitest";
import type { SweepSample, SweepScreen } from "./resize-record.ts";
import { MOVE_PER_PX, MOVE_TOL, blankFrames, jumps, staleLayouts } from "./resize-record.ts";

const sample = (i: number, vw: number, vh: number, boxes: SweepSample["boxes"], blank: boolean | null = false): SweepSample => ({ i, vw, vh, view: "encounter||||", blank, boxes });
const screen = (samples: SweepSample[], stops: SweepScreen["stops"] = []): SweepScreen => ({ name: "toy", samples, stops, error: null });

describe("the three tests", () => {
  it("holds a box to the layout's rate times the window's change, and fails a jump", () => {
    // The trunk's run bar at 1280 by 720: 39 px for a window 20 by 23 larger is scaling, not a pop.
    const scaling = screen([sample(0, 1280, 720, { "c:menu": [1188, 0, 41, 27] }), sample(1, 1300, 743, { "c:menu": [1225, 0, 43, 28] })]);
    expect(jumps(scaling)).toEqual([]);
    const allow = MOVE_PER_PX * (20 + 23) + MOVE_TOL;
    const thrown = screen([sample(0, 1280, 720, { "c:menu": [1188, 0, 41, 27] }), sample(1, 1300, 743, { "c:menu": [1188 - allow - 41, 0, 41, 27] })]);
    expect(jumps(thrown).map((f) => f.test)).toEqual(["jump"]);
  });

  it("reads a card whose size steps as a jump", () => {
    // The trunk's card reward across 1280 wide: 200x273 to 241x331 in one frame, its edges 78 px against 49.
    const popped = screen([sample(0, 1254, 725, { "c:take": [753, 218, 200, 273] }), sample(1, 1280, 720, { "c:take": [790, 179, 241, 331] })]);
    expect(jumps(popped)).toHaveLength(1);
  });

  it("reads a box by its edges: one that grows a step to the right jumps though its centre moves less than allowed", () => {
    // The window grows 26 by 5 (49 px allowed); the box's right edge moves 80, its centre 40.
    const grown = screen([sample(0, 1254, 725, { "c:panel": [100, 100, 200, 200] }), sample(1, 1280, 720, { "c:panel": [100, 100, 280, 200] })]);
    expect(jumps(grown)).toHaveLength(1);
  });

  it("does not compare two frames of different views, or a box one of them lacks", () => {
    const a = sample(0, 1280, 720, { "c:x": [0, 0, 10, 10] });
    const b = { ...sample(1, 1290, 720, { "c:x": [900, 0, 10, 10], "c:y": [0, 0, 1, 1] }), view: "encounter|prologue panel 1|||" };
    expect(jumps(screen([a, b]))).toEqual([]);
    expect(jumps(screen([a, sample(1, 1290, 720, {}), sample(2, 1300, 720, { "c:x": [900, 0, 10, 10] })]))).toEqual([]);
  });

  it("fails a blank frame, and a stop that differs from the fresh page or draws other boxes", () => {
    expect(blankFrames(screen([sample(0, 1024, 768, {}, true), sample(1, 1030, 770, {}, null)]))).toHaveLength(1);
    const at = (boxes: SweepSample["boxes"]) => sample(-1, 1440, 900, boxes);
    const stops = [{ size: "1440x900", resized: at({ "c:a": [10, 10, 50, 20], "c:b": [0, 0, 5, 5] }), fresh: at({ "c:a": [12, 10, 50, 20], "c:c": [0, 0, 5, 5] }) }];
    const f = staleLayouts(screen([], stops)).map((x) => x.text);
    expect(f).toHaveLength(3);
    expect(f.join("\n")).toMatch(/drawn but not on a fresh page: c:b/);
    expect(f.join("\n")).toMatch(/missing that a fresh page draws: c:c/);
    expect(f.join("\n")).toMatch(/c:a stands at 10,10 50x20 after resizing and at 12,10 50x20 on a fresh page/);
  });
});
