// The strength check's line on every stop page (ledger LN70; harness unit HQ): the owner gave no number for how far a
// card may stand above the rest, so each number `bold.far-stronger` decides by is proposed (targets.ts LIMITS
// `strength.*`), and every page lists it among the proposed numbers, with the check's value beside it, so he can move it.

import { afterEach, describe, expect, it } from "vitest";
import { LIMITS } from "../../targets.ts";
import { type FixtureRun, HARNESS, hoursLater, runAtStop } from "./fixture.ts";

const made: FixtureRun[] = [];
afterEach(() => made.splice(0).forEach((f) => f.remove()));

describe("the strength check's proposed numbers on a stop page", () => {
  it("lists each, with its value and unit, among the proposed numbers", async () => {
    const f = runAtStop(1);
    made.push(f);
    const { readStop } = await import("../read.ts");
    const d = await readStop({ dir: f.dir, n: 1, now: hoursLater(21), harness: HARNESS });
    for (const id of ["strength.times", "strength.bound", "strength.share", "strength.group", "strength.work"] as const) {
      const row = d.daggers.find((x) => x.id === id);
      expect(row, id).toBeDefined();
      expect(row!.source).toBe("proposed");
      expect(row!.line).toContain(String(LIMITS[id].value));
    }
  });
});
