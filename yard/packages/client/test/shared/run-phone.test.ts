// The run pages' card faces on the phone form (run-phone.ts), over the phone's sizes from 660 by 340 to 932 by 430: the
// reward's offers stand between the run bar and the foot, and fit the row beside the receipt or scroll it; the Fence's
// shelf fits its columns beside the host; and no face's rules text is drawn under PHONE.rules.

import { describe, expect, it } from "vitest";
import { PHONE } from "../../src/shared/layout/phone.ts";
import { FACE, PHONE_FACE_LEAST, RUN_PHONE, TITLE_PHONE, phoneFenceShelf, phoneRewardFaceScale, phoneRewardOverflows, phoneTextFloor, phoneTitleMenu, phoneTitleSize } from "../../src/shared/layout/run-phone.ts";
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
        // Beside whoever gives them, on the smallest phones, three scroll.
        if (n <= 3 && f.size.w >= 844) expect(phoneRewardOverflows(f.size, n, k), `${f.size.w}x${f.size.h} n=${n}`).toBe(false);
        // In the case's open file the row has the receipt's column too.
        const open = phoneRewardFaceScale(f.size, n, true);
        expect(open, `${f.size.w}x${f.size.h} n=${n}`).toBeGreaterThanOrEqual(k);
        if (n <= 3) expect(phoneRewardOverflows(f.size, n, open, true), `${f.size.w}x${f.size.h} n=${n} filed`).toBe(false);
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
      const shelf = f.size.w - P.beside - 2 * P.pad - P.rosa - P.gap;
      expect(cols).toBeGreaterThanOrEqual(f.size.w >= 800 ? 3 : 2);
      expect(k).toBeGreaterThanOrEqual(1);
      expect(cols * FACE.w * k + (cols - 1) * P.shelfGap, `${f.size.w}x${f.size.h}`).toBeLessThanOrEqual(shelf + 0.5);
      for (const px of fitted(phoneTextFloor(k))) expect(px * k).toBeGreaterThanOrEqual(PHONE.rules - 1e-9);
    }
  });
});

// Regression (unit hermark-phone, verify r2): the title's cover kept the desk's padding and its 96 px title, so its
// WIKI, SETTINGS and CREDITS row ran past the foot at 750 by 340 and 800 by 360, and at 844 by 390 with a run to
// CONTINUE; the cover does not scroll, so SETTINGS and CREDITS could not be reached from the title.
describe("the title on a phone", () => {
  /** The cover's whole height: its padding, the kicker, the title on its one line, the menu. */
  const column = (size: number, rows: number) => 2 * TITLE_PHONE.pad + TITLE_PHONE.kicker + TITLE_PHONE.between + 0.9 * size + TITLE_PHONE.gap + phoneTitleMenu(rows);

  it("fits its menu under its title at every phone size, with a run to continue or a run to look back on", () => {
    for (const f of phones())
      for (const rows of [4, 5]) {
        const size = phoneTitleSize(f.size.h, rows, 96);
        expect(column(size, rows), `${rows} rows at ${f.size.w}x${f.size.h}`).toBeLessThanOrEqual(f.size.h);
        expect(size).toBeGreaterThanOrEqual(TITLE_PHONE.least);
      }
  });

  it("keeps the desk's title size where the phone has the room, and a big one at 750 by 340", () => {
    expect(phoneTitleSize(430, 3, 96)).toBe(96);
    expect(phoneTitleSize(340, 4, 96)).toBeGreaterThanOrEqual(60);
  });

  it("makes each of the menu's rows a tap tall", () => {
    expect(TITLE_PHONE.row).toBeGreaterThanOrEqual(PHONE.tap);
    expect(phoneTitleMenu(4)).toBe(4 * PHONE.tap + 3 * TITLE_PHONE.gap);
  });
});
