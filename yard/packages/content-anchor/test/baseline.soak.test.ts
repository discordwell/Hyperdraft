// The shipped expert plays the anchor whole on a worker thread, as bin/baseline.ts plays it: the sim's pool loads the
// anchor by file, since the sim does not depend on this package.

import { describe, expect, it } from "vitest";
import { NO_OVERRIDES, runPool, seedsOf } from "@yard/sim";
import { ANCHOR, shippedSpec } from "../bin/baseline.ts";

describe("the shipped expert on the anchor", () => {
  it("plays a Hard run to its end on a worker", async () => {
    const [r] = await runPool([{ game: ANCHOR, spec: shippedSpec(), seeds: seedsOf("dev", 1), difficulty: "hard", overrides: NO_OVERRIDES }], 1);
    const row = r!.rows[0]!;
    expect(["won", "lost"]).toContain(row.result);
    expect(row.encounters).toBeGreaterThan(3);
  }, 120_000);
});
