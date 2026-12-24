// The stage's resolution (stage/resolution.ts): one function for the 2D stage, the 3D fight and title, and the graphics
// loop's expectation. The desk's numbers are what the 2D stage and the 3D stage drew by before the phone form; the phone
// form caps at 2 (2D) and 1.5 (3D).

import { describe, expect, it } from "vitest";
import { STAGE_CAPS, STAGE_MAX_RESOLUTION, stageResolution } from "../../src/stage/resolution.ts";

const DPRS = [0, 1, 1.25, 1.5, 2, 2.625, 3, 4];
const SCALES = [0.6, 0.75, 1, 1.2, 1.333, 1.6, 2, 3.2];

describe("the stage's resolution", () => {
  it("is on desk what the 2D stage and the 3D stage drew at before the phone form", () => {
    for (const dpr of DPRS)
      for (const scale of SCALES) {
        expect(stageResolution(dpr, scale)).toBe(Math.min(2.5, (dpr || 1) * scale));
        expect(stageResolution(dpr, scale, "desk", "pixi")).toBe(Math.min(2.5, (dpr || 1) * scale));
        for (const width of [320, 1024, 1440, 2048]) {
          // cinema/scene.tsx before: min(1.6, stageResolution(dpr, scale), 2048 / clientWidth).
          const was = Math.min(1.6, Math.min(2.5, (dpr || 1) * scale), 2048 / Math.max(1, width));
          expect(stageResolution(dpr, scale, "desk", "three", width)).toBe(was);
        }
      }
    expect(STAGE_MAX_RESOLUTION).toBe(2.5);
  });

  it("caps a phone's stages lower: 2 for the 2D stage, 1.5 for the 3D", () => {
    expect(STAGE_CAPS.phone).toEqual({ pixi: 2, three: 1.5 });
    expect(stageResolution(3, 1, "phone")).toBe(2);
    expect(stageResolution(3, 1, "phone", "three", 844)).toBe(1.5);
    expect(stageResolution(1.5, 1, "phone")).toBe(1.5);
    expect(stageResolution(2, 0.9, "phone", "three", 712)).toBe(1.5);
  });

  it("lets a 3D buffer asked for wider have the screen's own pixels up to that width, and leaves every other as it was", () => {
    expect(stageResolution(2, 1, "desk", "three", 1728, 3456)).toBe(2);
    expect(stageResolution(2, 1, "desk", "three", 2560, 3456)).toBeCloseTo(3456 / 2560, 6);
    expect(stageResolution(1, 1, "desk", "three", 1728, 3456)).toBe(1);
    expect(stageResolution(3, 1, "phone", "three", 844, 3456)).toBe(2);
    expect(stageResolution(2, 1, "desk", "three", 1728)).toBeCloseTo(2048 / 1728, 6);
  });
});

it("gives a game that asks for a wider 3D buffer the screen's own pixels up to that width, and leaves every other game's as it was", () => {
  expect(stageResolution(2, 1, "desk", "three", 1728, 3456)).toBe(2);
  expect(stageResolution(2, 1, "desk", "three", 2560, 3456)).toBeCloseTo(3456 / 2560, 6);
  expect(stageResolution(1, 1, "desk", "three", 1728, 3456)).toBe(1);
  expect(stageResolution(3, 1, "phone", "three", 844, 3456)).toBe(2);
  expect(stageResolution(2, 1, "desk", "three", 1728)).toBeCloseTo(2048 / 1728, 6);
});
