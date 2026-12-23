// A gate's job prices a measure on a budget by what its own tool says a start would spend (harness unit IB's item 4,
// built in unit ID): the growth measure's bin asked with `--estimate` in the folder the job runs in, its budget less what earlier
// starts spent; the least of that and the tool's last finished run, since a budget is a ceiling and a small game's whole
// measure may cost less; and no bin asked where the job names no folder.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { jobPlace, parseSpec } from "../../cmd/job.ts";
import { labChunks } from "../../jobs/T5.job.ts";
import { LIMITS } from "../../targets.ts";
import { testDir } from "../../../packages/tmp/src/test.ts";

const YARD = resolve(import.meta.dirname, "..", "..", "..");
const top = testDir("yard-id-estimate-");
const saved = { ...process.env };
afterAll(() => {
  process.env = { ...saved };
  rmSync(top, { recursive: true, force: true });
});

const runs = join(top, "runs");
const growth = labChunks("stub", runs).find((c) => c.id === "growth")!;
const spec = parseSpec({ what: "a gate's measures", fixed: 1, of: "measures", arms: 1, chunks: [growth], chunkThreadSeconds: 1800, workers: 2, wallBudget: 6 * 3600 }, "test");
const out = join(runs, "stub", "jobs", "T5", "r1", "gate", "abc.json");
const chunks = join(runs, "stub", "jobs", "T5", "r1", "gate", "abc");
const place = (cwd?: string) => jobPlace({ repo: top, game: "stub", out, chunks, spec, done: [], hereSlots: 8, ...(cwd === undefined ? {} : { cwd }) }).place.chunks[0]!;
const budget = (LIMITS["measure.budget"].value as readonly number[])[0]! * 3600;

describe("a budgeted measure's estimate", () => {
  it("is what its tool says a start would spend, asked in the folder the job runs in", () => {
    process.env["YARD_MACHINES"] = join(top, "no-machines.json");
    mkdirSync(join(runs, "stub", "lab"), { recursive: true });
    const c = place(YARD);
    expect(c.from).toBe("budget");
    expect(c.threadSeconds).toBe(budget);
    expect(c.source).toMatch(/^its budget, 1\.00 thread-hours \(its tool asked with --estimate\)$/);
    // No folder named: no bin is asked, and with no earlier run the job's flat figure stands.
    expect(place().from).toBe("flat");
  }, 600_000);

  it("is its last finished run where that cost less than the budget left", () => {
    const lab = join(runs, "stub", "lab");
    writeFileSync(join(lab, "growth.timing.json"), JSON.stringify({ version: 1, tool: "discover:growth", game: "stub", at: "2026-12-15T00:00:00.000Z", machine: "here", workers: 1, wallSeconds: 600, threadSeconds: 600, chunks: { total: 20, played: 20, partial: 0, cached: 0 }, perChunk: { mean: 30, q1: 30, median: 30, q3: 30, max: 30 } }));
    const c = place(YARD);
    expect(c.from).toBe("timing");
    expect(c.threadSeconds).toBe(600);
  }, 600_000);
});
