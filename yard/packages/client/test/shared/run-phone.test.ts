// The run pages' card faces on the phone form (run-phone.ts), over the phone's sizes from 660 by 340 to 932 by 430: the
// reward's offers stand between the run bar and the foot, and fit the row beside the receipt or scroll it; the Fence's
// shelf fits its columns beside the host; and no face's rules text is drawn under PHONE.rules.

import { describe, expect, it } from "vitest";
import { PHONE } from "../../src/shared/layout/phone.ts";
import { FACE, PHONE_FACE_LEAST, RUN_PHONE, phoneFenceShelf, phoneRewardFaceScale, phoneRewardOverflows, phoneTextFloor } from "../../src/shared/layout/run-phone.ts";
import type { Frame } from "../../src/shared/layout/screens.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";

const WIDTHS = [660, 700, 712, 750, 800, 844, 880, 932];
const HEIGHTS = [340, 360, 375, 390, 410, 430];

function phones(): Frame[] {
  return WIDTHS.flatMap((w) =>
    HEIGHTS.map((h) => {
      const r = frameOf({ w, h });
      if (!r.ok || r.frame.form !== "phone") throw new Error(`${w}x${h} is no phone frame`);
      return r.frame;
    }),
  );
}

/** The text sizes Card fits a face's rules to (Card.tsx TEXT_SIZES.wide), as its `textFloor` filters them. */
const fitted = (floor: number): number[] => [13, 12, 11].filter((px, i) => i === 0 || px >= floor);

describe("the reward on a phone", () => {
  it("draws its offers between the bar and the foot, and three of them side by side", () => {
    for (const f of phones())
      for (const n of [1, 2, 3, 4, 5]) {
        const k = phoneRewardFaceScale(f.size, n);
        const P = RUN_PHONE;
        expect(P.bar + 2 * P.pad + FACE.h * k + P.ware + P.gap + P.foot, `${f.size.w}x${f.size.h} n=${n}`).toBeLessThanOrEqual(f.size.h + 0.5);
        if (n <= 3) expect(phoneRewardOverflows(f.size, n, k), `${f.size.w}x${f.size.h} n=${n}`).toBe(false);
      }
  });

  it("never draws a face so small that its first text size is under the rules floor", () => {
    for (const f of phones())
      for (const n of [1, 3, 5]) {
        const k = phoneRewardFaceScale(f.size, n);
        expect(k).toBeGreaterThanOrEqual(PHONE_FACE_LEAST);
        for (const px of fitted(phoneTextFloor(k))) expect(px * k, `${f.size.w}x${f.size.h} n=${n} ${px}px`).toBeGreaterThanOrEqual(PHONE.rules - 1e-9);
      }
  });

  it("scrolls the row of an elite's five", () => {
    const f = phones().find((x) => x.size.w === 844 && x.size.h === 390)!;
    const k = phoneRewardFaceScale(f.size, 5);
    expect(phoneRewardOverflows(f.size, 5, k)).toBe(true);
  });
});

describe("the Fence on a phone", () => {
  it("fits its columns of faces beside the host, at scale 1 or more, the rules never under the floor", () => {
    for (const f of phones()) {
      const { cols, k } = phoneFenceShelf(f.size);
      const P = RUN_PHONE;
      const shelf = f.size.w - 2 * P.pad - P.rosa - P.gap;
      expect(cols).toBeGreaterThanOrEqual(3);
      expect(k).toBeGreaterThanOrEqual(1);
      expect(cols * FACE.w * k + (cols - 1) * P.shelfGap, `${f.size.w}x${f.size.h}`).toBeLessThanOrEqual(shelf + 0.5);
      for (const px of fitted(phoneTextFloor(k))) expect(px * k).toBeGreaterThanOrEqual(PHONE.rules - 1e-9);
    }
  });
});
