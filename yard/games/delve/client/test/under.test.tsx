// The fights the map has under the grass (skin/under.ts; 2026-12-23, as asked: the pictures of the Ice Cave, An Old Tunnel and
// The Stone Ring showed the meadow, its moon and her house), and the caves of Act 1 from its second stop on (2026-12-23, as asked:
// "fights that stand in a cave").

import { describe, expect, it } from "vitest";
import { IDS } from "../../content/act1/index.ts";
import { act3FightId } from "../../content/act3/index.ts";
import { room } from "../skin/land.ts";
import { GROUND, INK } from "../skin.tsx";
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
const stop = (row: number, [w, h]: readonly [number, number]) => {
  const { pixels, living } = room("fell", w, h, false, { burning: 3 }, undefined, hourAt("fell", { stops: [{ id: "here", row }], rows: 6, at: "here" } as never, IDS.wolves));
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

// 2026-12-23, as asked: "A room of its own in the picture: a low gallery, props, one lamp she did not hang."
describe("The Low Gallery", () => {
  it.each(SIZES)("has a room of its own beside the halls of its act, rock to every edge, on a stage of %i by %i", (w, h) => {
    const at = (n: number) => room("hall", w, h, false, undefined, undefined, hourAt("hall", undefined, act3FightId(n))).pixels;
    const gallery = at(307);
    expect(gallery).toHaveLength(w * h);
    expect(gallery.includes("")).toBe(false);
    expect(at(301)).toEqual(at(302));
    expect(gallery).not.toEqual(at(301));
  });
});
