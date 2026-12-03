// Every executable example runs through the real core (bible part 3 section 3).

import { describe, expect, it } from "vitest";
import { runExample } from "@yard/core";
import { noir } from "../src/index.ts";
import { wineCellarExample } from "../src/examples/wine-cellar.ts";

describe("executable examples", () => {
  it("Down in the Wine Cellar replays as part 1 section 7 states", () => {
    const report = runExample(noir, wineCellarExample);
    expect(report.failures).toEqual([]);
    expect(report.ok).toBe(true);
  });
});
