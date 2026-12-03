// The fire census's never-fired lists answer "does any run reach this?"
// (README: every relic never fired, case never started). Sampled encounters
// start any case with any relics, boss relics included, so what they fire
// must not count as reached. Review finding R17.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";

const yard = fileURLToPath(new URL("../../..", import.meta.url));

describe("the fire census", () => {
  // R17: bin/coverage.ts recorded sampled encounters (randomEncounterSetup:
  // any case, relics from the whole list) into the same Coverage as the runs,
  // and neverFired read that one table. The report now reads the runs alone.
  it("R17: a boss relic, which no run holds in a fight while Act 1 is the last act, is listed as never fired", () => {
    // The premise: a boss relic is chosen only after the last act's boss case closes, which ends the run (rules 101, 102).
    expect(noir.content.acts.length).toBe(1);
    const out = join(mkdtempSync(join(tmpdir(), "census-")), "cov.json");
    execFileSync(process.execPath, ["packages/sim/bin/coverage.ts", "150", "2", "0", "--workers", "1", "--out", out], { cwd: yard, stdio: "pipe" });
    const report = JSON.parse(readFileSync(out, "utf8")).report as { relicsNeverFired: string[] };
    const bossRelics = Object.values(noir.content.relics).filter((r) => r.rarity === "boss").map((r) => r.id);
    expect(bossRelics.length).toBeGreaterThan(0);
    expect(bossRelics.filter((id) => !report.relicsNeverFired.includes(id))).toEqual([]);
  }, 60_000);
});
