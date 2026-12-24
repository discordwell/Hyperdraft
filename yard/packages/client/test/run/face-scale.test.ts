// Regression (the late notes, 2026-12-07; the owner, BRIEF 5.13: resizing "just kind of awkwardly pops in"): at 1280
// wide the card reward's offers and Study's cards changed size in one frame (an offer 200x273 to 241x331, a Study card
// 208x286 to 170x233), where run/style.ts's 1279 px rules set another scale. The scale is now a ramp over the 100 px
// below the step: as before at 1024 and from 1280 on, and never a step the resize sweep's 32 px frames can see. (A list of
// cards, and Study with it, has one scale at every width since.)

import { hisPlaces } from "../../src/shared/layout/his.ts";
import { describe, expect, it } from "vitest";
import { FACE_RAMP_FROM, FACE_RAMP_TO, OFFER_K, faceScaleAt } from "../../src/run/parts.tsx";
import { OFFER_WARE, rewardFaceScale, sheetBeside } from "../../src/run/Reward.tsx";
import { skin } from "../../src/shared/theme/skin.ts";

describe("a card face's scale across the 1280 step", () => {
  it("is the narrow scale at 1024 and the wide one from 1280 on", () => {
    const k = OFFER_K;
    expect(faceScaleAt(1024, k.narrow, k.wide)).toBe(k.narrow);
    expect(faceScaleAt(FACE_RAMP_FROM, k.narrow, k.wide)).toBe(k.narrow);
    expect(faceScaleAt(1280, k.narrow, k.wide)).toBe(k.wide);
    expect(faceScaleAt(1920, k.narrow, k.wide)).toBe(k.wide);
    expect(FACE_RAMP_TO).toBe(1280);
  });

  it("moves no card edge further than the sweep allows between two of its frames (32 px of window)", () => {
    // A reward offer's unscaled face is about 154 by 210; the sweep lets a box move 1.5 px a pixel of window, and 2.5.
    for (let w = 1024; w <= 1440; w++) {
      const a = faceScaleAt(w, OFFER_K.narrow, OFFER_K.wide);
      const b = faceScaleAt(w + 32, OFFER_K.narrow, OFFER_K.wide);
      expect(Math.abs(b - a) * 210, `${w} to ${w + 32}`).toBeLessThanOrEqual(1.5 * 32 + 2.5);
      expect(b).toBeGreaterThanOrEqual(a);
    }
  });
});

// Rule 100 (the one tuning, 2026-12-08, BRIEF 5.19): an elite's card choice is five. Five faces at OFFER_K's scale were
// wider than the screen (the 1440 frame run/expert/regular/1056003/92 drew its fifth past the window's edge); the
// offers fit the row, and three are drawn as before.
describe("the card reward's offers", () => {
  it("fit their row at every width, five as well as three, and three keep OFFER_K's scale, growing with a page past 1440", () => {
    for (const w of [1024, 1100, 1180, 1230, 1279, 1280, 1366, 1419, 1420, 1440, 1665, 1800]) {
      const { column, k: hisK } = hisPlaces({ w, h: 900 });
      const sheet = (n: number): number => (sheetBeside(w, n) ? 404 * hisK : 0);
      const room = (n: number): number => w - column - 26 * hisK - sheet(n) - 2 * 12;
      for (const n of [2, 3, 4, 5, 6]) {
        const k = rewardFaceScale(w, n);
        expect(n * (skin.card.wide.w * k + OFFER_WARE) + (n - 1) * 28, `${n} at ${w}`).toBeLessThanOrEqual(room(n));
        if (n <= 3) expect(k, `${n} at ${w}`).toBeCloseTo(faceScaleAt(w, OFFER_K.narrow, OFFER_K.wide) * Math.max(1, w / 1440), 9);
      }
    }
  });
});

