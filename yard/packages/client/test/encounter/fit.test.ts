// Things that must fit their box at every size between 1024 by 768 and 1440 by
// 900 (SPEC §5.4: nothing clipped).

import { describe, expect, it } from "vitest";
import { fuseFit } from "../../src/encounter/CaseBand.tsx";
import { fenceFaceScale } from "../../src/run/Fence.tsx";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { skin } from "../../src/shared/theme/skin.ts";
import { frameAt } from "./helpers.ts";

/** n enemies of the detective's height. */
const normal = (n: number): number[] => Array.from({ length: n }, () => 1);

const sizes = [
  [1024, 768],
  [1280, 720],
  [1280, 800],
  [1366, 768],
  [1440, 900],
] as const;

// Regression (2026-12-03, VERIFY-client defect 7): the boss's fuse to Heat on 10 was 284 px in a 216 px title block.
describe("the turn fuse", () => {
  it("fits its title block for every Heat turn up to 14 at every size", () => {
    for (const [w, h] of sizes) {
      const title = encounterLayout(frameAt(w, h), { heights: normal(1), tallest: 1, steps: 3, hand: 5, side: false, nextTurn: [], stalling: false, spendSlots: 2 }).titleBlock;
      for (let n = 1; n <= 14; n++) {
        const { box, gap } = fuseFit(n, title.w, title.w < 180);
        const used = n * box + 10 + (n - 1) * gap;
        expect(used, `${w}x${h}, Heat on ${n}`).toBeLessThanOrEqual(title.w);
        expect(box).toBeGreaterThanOrEqual(6);
      }
    }
  });
});

// Regression (2026-12-03, VERIFY-client defect 5): at 1280 by 720 the Fence's six cards made a 1389 px row in a 1280 px box.
describe("the Fence's cards", () => {
  it("fit the row at every width", () => {
    for (const [w] of sizes) {
      const k = fenceFaceScale(w);
      const wide = w >= 1280;
      const used = (wide ? 16 * 2 + 220 + 24 + 5 * 16 : 12 * 2 + 5 * 8) + 6 * skin.card.wide.w * k;
      expect(used, `${w}`).toBeLessThanOrEqual(w);
    }
    expect(fenceFaceScale(1440)).toBeCloseTo(1.15);
  });
});
