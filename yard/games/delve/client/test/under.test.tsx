// The fights the map has under the grass (skin/under.ts; 2026-12-23, as asked: the pictures of the Ice Cave, An Old Tunnel and
// The Stone Ring showed the meadow, its moon and her house).

import { describe, expect, it } from "vitest";
import { IDS } from "../../content/act1/index.ts";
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
