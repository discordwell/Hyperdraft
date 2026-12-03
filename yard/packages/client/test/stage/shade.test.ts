// The shade under the bottom band (stage/shade.ts). Regression (2026-12-03): with
// the hand bare (an enemy turn) the picture's bottom edge showed as a hard line
// across the screen at 1440 by 900, because the shade held at its strength over
// the picture and the ink below it was solid. The shade now reaches solid at
// the edge, so both sides of the edge are the same ink.

import { describe, expect, it } from "vitest";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { shadeAt, shadeStops } from "../../src/stage/shade.ts";

/** n enemies of the detective's height. */
const normal = (n: number): number[] => Array.from({ length: n }, () => 1);

describe("the shade under the bottom band", () => {
  for (const [w, h] of [
    [1440, 900],
    [1280, 720],
    [1024, 768],
  ] as const)
    it(`is clear over the figures, at its strength under the band's top, and solid from the picture's edge down at ${w} by ${h}`, () => {
      const f = frameFor({ w, h });
      if (!f.ok) throw new Error("frame");
      const l = encounterLayout(f.frame, { heights: normal(3), tallest: 1, steps: 3, hand: 5, side: false, nextTurn: [], stalling: false, spendSlots: 2 });
      const st = shadeStops({ bandTop: l.bottom.y, unit: l.unit, picture: l.picture });
      expect(shadeAt(l.augie.feet.y, st)).toBe(0);
      for (const p of [l.playerPlate, ...l.enemyPlates]) expect(shadeAt(p.y, st)).toBe(0);
      // At 1024 by 768 the picture ends right at the band's top, so the first rise goes straight to solid there.
      expect(shadeAt(st.full, st)).toBeCloseTo(st.edge > st.full ? skin.stage.shadeAlpha : 1, 6);
      const edge = l.picture.y + l.picture.h;
      expect(shadeAt(edge - 0.01, st)).toBeGreaterThan(0.999);
      expect(shadeAt(edge, st)).toBe(1);
      expect(shadeAt(f.frame.size.h, st)).toBe(1);
      let last = 0;
      for (let y = 0; y <= f.frame.size.h; y++) {
        const a = shadeAt(y, st);
        expect(a).toBeGreaterThanOrEqual(last);
        last = a;
      }
    });
});
