// The draw's spread (src/fights.ts spreadRuns; act1-rulings: "for one deck in one case, the spread across shuffles is
// wide"): each ordinary case a run follows is played again, the same deck into the same case, on other shuffles.

import { describe, expect, it } from "vitest";
import { caseDef } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NOIR, NO_OVERRIDES, seedsOf, spreadRuns } from "../src/index.ts";

// Three whole runs' cases, each played again four times, take about 14 s: a sweep, `pnpm game:soak`'s. `pnpm game` holds
// the same test on the third of those runs alone, which follows 5 ordinary cases in 0.2 s (L2, 2026-12-08).
const RUNS = [
  { seeds: seedsOf("dev", 3, 4500), rowsOver: 8, also: { tags: ["sweep"], timeout: 300_000 }, on: "" },
  { seeds: seedsOf("dev", 3, 4500).slice(2), rowsOver: 2, also: { timeout: 120_000 }, on: ", on one run (pnpm game's sample)" },
];

/** The cases an act starts on its own. An act that opens on its board (`opensOn`) starts none: its first case is a lead to follow. */
const STARTED = noir.content.acts.filter((a) => a.opensOn === undefined).flatMap((a) => a.coldOpens);

describe("sim:spread", () => {
  for (const { seeds, rowsOver, also, on } of RUNS) {
    it(`plays every ordinary case a run followed again on other shuffles, and the shuffle alone moves what it costs${on}`, also, () => {
      const rows = spreadRuns(noir, { game: NOIR, spec: { bot: "greedy" }, seeds, difficulty: "regular", overrides: NO_OVERRIDES, samples: 4 });
      expect(rows.length).toBeGreaterThan(rowsOver);
      for (const r of rows) {
        expect(caseDef(noir.content, r.caseId as never).tier).toBe("normal");
        expect(STARTED).not.toContain(r.caseId);
        expect(r.hp).toHaveLength(4);
      }
      expect(rows.some((r) => new Set(r.hp).size > 1)).toBe(true);
    });
  }
});
