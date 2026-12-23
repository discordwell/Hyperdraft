// Things that must fit their box at every size between 1024 by 768 and 1440 by
// 900 (SPEC §5.4: nothing clipped).

import { describe, expect, it } from "vitest";
import { fenceFaceScale } from "../../src/run/Fence.tsx";
import { hisPlaces } from "../../src/shared/layout/his.ts";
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

// Regression (2026-12-03, VERIFY-client defect 5): at 1280 by 720 the Fence's six cards made a 1389 px row in a 1280 px box.
describe("the Fence's cards", () => {
  it("fit the row at every width", () => {
    for (const [w] of sizes) {
      const k = fenceFaceScale(w);
      const wide = w >= 1280;
      const used = hisPlaces({ w, h: 900 }).column + (wide ? 8 + 16 + 176 + 18 + 5 * 10 : 12 * 2 + 5 * 8) + 6 * skin.card.wide.w * k;
      expect(used, `${w}`).toBeLessThanOrEqual(w + 1e-6);
    }
    // On a window of 1728 by 934 the page is 1665 wide: its rules are 16 px and more there.
    expect(fenceFaceScale(1665) * 13 * (1728 / 1665)).toBeGreaterThanOrEqual(16);
  });
});
