import { describe, expect, it } from "vitest";
import { blowOf } from "../rail/blow.ts";
import { plateCount } from "../rail/plates.ts";
import { projectileFamilyOf, shotWindow } from "../rail/strike.ts";
import { COUPLE_LAND_MS, COUPLE_SETTLE_MS } from "../rail/ride.ts";

describe("visible blow steps", () => {
  it("uses the four damage steps and makes a scratch a nudge", () => {
    expect(blowOf(2)).toMatchObject({ kind: "scratch", nudge: true, force: 0 });
    expect(blowOf(6)).toMatchObject({ kind: "hit", nudge: false, force: 0 });
    expect(blowOf(14).force).toBeLessThanOrEqual(0.1);
    expect(blowOf(15).force).toBeGreaterThanOrEqual(0.3);
    expect(blowOf(30)).toMatchObject({ kind: "crushing", force: 0.6 });
    expect(blowOf(2, true)).toMatchObject({ kind: "hit", felled: true });
    expect(blowOf(9).throw).toBeCloseTo(14, 0);
    expect(blowOf(25).throw).toBeCloseTo(26, 0);
    expect(blowOf(60).throw).toBeCloseTo(40, 0);
    expect(blowOf(60).throw / blowOf(6).throw).toBeGreaterThan(2.9);
  });

  it("keeps the shot's arrival on the attack's contact at every replay pace", () => {
    for (const pace of [1, 2, 4, 3.6]) {
      const lead = 100 / pace;
      const at = 1200 / pace;
      const w = shotWindow(at, lead);
      expect(w.land).toBe(at + lead);
      expect(w.land - w.launch).toBeCloseTo(Math.min(90, lead), 10);
    }
  });

  it("routes projectile shapes by card kind", () => {
    expect([projectileFamilyOf("steam_hammer"), projectileFamilyOf("buckshot"), projectileFamilyOf("unknown")]).toEqual(["steam", "shot", "slug"]);
  });

  it("keeps a coupling's landing on the clank inside its 210 ms window", () => {
    expect(COUPLE_LAND_MS).toBe(70);
    expect(COUPLE_SETTLE_MS).toBe(210);
    expect(COUPLE_LAND_MS).toBeLessThan(COUPLE_SETTLE_MS);
  });

  it("puts one visible Block plate over each five points, up to six", () => {
    expect([0, 1, 5, 6, 25, 26, 30, 31, 80].map(plateCount)).toEqual([0, 1, 1, 2, 5, 6, 6, 6, 6]);
  });
});

