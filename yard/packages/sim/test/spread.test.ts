// The draw's spread (src/fights.ts spreadRuns; act1-rulings: "for one deck in one case, the spread across shuffles is
// wide"): each ordinary case a run follows is played again, the same deck into the same case, on other shuffles.

import { describe, expect, it } from "vitest";
import { caseDef } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NOIR, NO_OVERRIDES, seedsOf, spreadRuns } from "../src/index.ts";

describe("sim:spread", () => {
  it("plays every ordinary case a run followed again on other shuffles, and the shuffle alone moves what it costs", () => {
    const rows = spreadRuns(noir, { game: NOIR, spec: { bot: "greedy" }, seeds: seedsOf("dev", 3, 4500), difficulty: "regular", overrides: NO_OVERRIDES, samples: 4 });
    expect(rows.length).toBeGreaterThan(8);
    for (const r of rows) {
      expect(caseDef(noir.content, r.caseId as never).tier).toBe("normal");
      expect(r.day).toBeGreaterThanOrEqual(2);
      expect(r.hp).toHaveLength(4);
    }
    expect(rows.some((r) => new Set(r.hp).size > 1)).toBe(true);
  }, 120_000);
});
