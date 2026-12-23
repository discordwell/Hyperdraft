// The stage's buffer on each form (DESIGN 1.1 "Performance"): the desk's as it always was, the phone's capped lower, so
// a phone's screen of ratio 3 draws the fight at 2 buffer pixels a design pixel and the street at 1.5.

import { describe, expect, it } from "vitest";
import { STAGE_MAX_RESOLUTION, stageResolution } from "../../src/stage/resolution.ts";

describe("the stage's resolution", () => {
  it("is the desk's as before", () => {
    expect(STAGE_MAX_RESOLUTION).toBe(2.5);
    for (const [dpr, scale] of [[1, 1], [2, 0.71], [2, 1.4], [3, 1], [1, 0.6]] as const) expect(stageResolution(dpr, scale)).toBe(Math.min(2.5, dpr * scale));
  });

  it("caps the phone's lower", () => {
    expect(stageResolution(3, 1, "phone")).toBe(2);
    expect(stageResolution(3, 1, "phone", "three", 844)).toBe(1.5);
    expect(stageResolution(1, 1, "phone")).toBe(1);
  });
});
