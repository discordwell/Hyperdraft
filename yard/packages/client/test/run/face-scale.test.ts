// Regression (the late notes, 2026-12-07; the owner, BRIEF 5.13: resizing "just kind of awkwardly pops in"): at 1280
// wide the card reward's offers and Study's cards changed size in one frame (an offer 200x273 to 241x331, a Study card
// 208x286 to 170x233), where run/style.ts's 1279 px rules set another scale. The scale is now a ramp over the 100 px
// below the step: as before at 1024 and from 1280 on, and never a step the resize sweep's 32 px frames can see.

import { describe, expect, it } from "vitest";
import { FACE_RAMP_FROM, FACE_RAMP_TO, OFFER_K, STUDY_K, faceScaleAt } from "../../src/run/parts.tsx";

describe("a card face's scale across the 1280 step", () => {
  it("is the narrow scale at 1024 and the wide one from 1280 on", () => {
    for (const k of [OFFER_K, STUDY_K]) {
      expect(faceScaleAt(1024, k.narrow, k.wide)).toBe(k.narrow);
      expect(faceScaleAt(FACE_RAMP_FROM, k.narrow, k.wide)).toBe(k.narrow);
      expect(faceScaleAt(1280, k.narrow, k.wide)).toBe(k.wide);
      expect(faceScaleAt(1920, k.narrow, k.wide)).toBe(k.wide);
    }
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
