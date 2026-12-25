// What is heard, measured (SPEC §8.7, §8.8, audio.md section 4): every sound
// draws a take inside the loudness rules, the same samples every time; the
// music tool refuses a page that is not CC0, trims, loops without a seam and
// limits; the manifest's beds meet the loudness targets; and each place
// has its beds.

import { describe, expect, it } from "vitest";
import { bedsFor } from "../../src/audio/beds.ts";

describe("the beds", () => {

  // Regression (2026-12-23, a watcher): the pawnbroker's tune began at the first purchase.
  it("the pawnbroker's shop is his from the first look at it", () => {
    expect(bedsFor({ screen: "board", act: 1, tier: null, hub: "office", shop: true })).toEqual(bedsFor({ screen: "fence", act: 1, tier: null }));
  });

  it("rains where it is seen to rain, and nowhere else", () => {
    // owner 2026-12-03: rain "for scenes where it's raining", occasionally.
    expect(bedsFor({ screen: "encounter", act: 1, tier: "normal", raining: true }).rain).toBe(true);
    // Regression (2026-12-23, a watcher): rain was heard in the office, whose window is dry.
    for (const screen of ["title", "board", "reward", "encounter"] as const) expect(bedsFor({ screen, act: 1, tier: null, hub: "office" }).rain, screen).toBe(false);
  });
});
