// The fights the map has under the grass (skin/under.ts; 2026-12-23, as asked: the pictures of the Ice Cave, An Old Tunnel and
// The Stone Ring showed the meadow, its moon and her house), and the caves of Act 1 from its second stop on (2026-12-23, as asked:
// "fights that stand in a cave").

import { describe, expect, it } from "vitest";
import { IDS } from "../../content/act1/index.ts";
import { room } from "../skin/land.ts";
import { GROUND, INK, ramp } from "../skin.tsx";
import { hourAt } from "../table.tsx";

/** A stage on a desk, and on a phone. */
const SIZES = [[333, 81], [422, 80], [288, 88]] as const;
const inks = (fight: (typeof IDS)[keyof typeof IDS], [w, h]: readonly [number, number]) => new Set(room("fell", w, h, false, undefined, undefined, hourAt("fell", undefined, fight)).pixels);

describe("the rooms under the meadow", () => {
  it.each(SIZES)("have rock to every edge, no sky and no moon, on a stage of %i by %i", (w, h) => {
    for (const fight of [IDS.tunnel, IDS.ring]) {
      const seen = inks(fight, [w, h]);
      expect(seen.has(GROUND.fell.sky)).toBe(false);
      expect(seen.has(INK.moon)).toBe(false);
      expect(seen.has("")).toBe(false);
    }
    expect(inks(IDS.wolves, [w, h]).has(GROUND.fell.sky)).toBe(true);
  });
});

/** How a fight at stop `row` + 1 of Act 1 looks: what of the night is seen, from its lowest cell up, and whether her windows are. */
const stop = (row: number, [w, h]: readonly [number, number], fight: (typeof IDS)[keyof typeof IDS] = IDS.wolves) => {
  const { pixels, living } = room("fell", w, h, false, { burning: 3 }, undefined, hourAt("fell", { stops: [{ id: "here", row }], rows: 6, at: "here" } as never, fight));
  const night = pixels.flatMap((ink, at) => (ink === GROUND.fell.sky ? [h - 1 - Math.floor(at / w)] : []));
  return { pixels, living, night: night.length, foot: Math.min(...night) };
};

describe("the caves of Act 1", () => {
  it.each(SIZES)("close stop by stop: the meadow, three mouths ever smaller and higher, then rock, on a stage of %i by %i", (w, h) => {
    const stops = [0, 1, 2, 3, 4, 5].map((row) => stop(row, [w, h]));
    for (const { pixels } of stops) expect(pixels.includes("")).toBe(false);
    const night = stops.map((s) => s.night);
    for (const row of [1, 2, 3]) {
      expect(night[row]).toBeGreaterThan(0);
      expect(night[row]).toBeLessThan(night[row - 1]!);
      expect(stops[row]!.foot).toBeGreaterThanOrEqual(stops[row - 1]!.foot);
    }
    expect(night.slice(4)).toEqual([0, 0]);
    expect(stops[4]!.pixels).not.toEqual(stops[5]!.pixels);
  });

  it.each(SIZES)("show a red seam under the last mouth to a fight whose name tells of digging, and to no other, on a stage of %i by %i", (w, h) => {
    const seam = new Set([INK.dress, INK.scarf].flatMap(ramp)), red = (row: number, fight: (typeof IDS)[keyof typeof IDS]) => stop(row, [w, h], fight).pixels.filter((ink) => seam.has(ink)).length;
    expect(red(4, IDS.mule)).toBeGreaterThan(w * h * 0.04);
    expect(red(4, IDS.wolves)).toBeLessThan(red(4, IDS.mule) / 10);
    expect(red(3, IDS.mule)).toBe(red(3, IDS.wolves));
  });

  it.each(SIZES)("let her chimney's smoke be seen through the mouth alone, on a stage of %i by %i", (w, h) => {
    for (const row of [1, 2, 3]) {
      const { pixels, living } = stop(row, [w, h]);
      for (const smoke of living.filter((o) => o.what === "smoke")) {
        expect(smoke.open).toBeDefined();
        for (let at = 0; at < w * h; at++) if (pixels[at] === GROUND.fell.sky) expect(smoke.open!(at % w, Math.floor(at / w))).toBe(true);
        expect(smoke.open!(w - 1, 0)).toBe(false);
      }
    }
    for (const row of [4, 5]) expect(stop(row, [w, h]).living.filter((o) => o.what === "smoke" || o.what === "star")).toEqual([]);
  });
});
