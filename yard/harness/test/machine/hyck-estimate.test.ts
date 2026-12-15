// The HY check's own plant of gap 1b (a job's estimate from the last finished run of the same tool). Harness unit HY's
// builder planted a timing file by hand. Here the real dud census plays a few runs of the stub game and ends done, and
// the next job of the same tool is priced from what it wrote, said with its source, its wall budget taken from it; and
// with no machines file the job runs here, as before HY.

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { jobPlace, parseSpec } from "../../cmd/job.ts";
import { BUDGET_FLOOR_S, BUDGET_MARGIN } from "../../jobs/estimate.ts";
import { labChunks } from "../../jobs/T5.job.ts";

const YARD = resolve(import.meta.dirname, "..", "..", "..");
const top = mkdtempSync(join(tmpdir(), "yard-hyck-estimate-"));
const saved = { ...process.env };
afterAll(() => {
  process.env = { ...saved };
  rmSync(top, { recursive: true, force: true });
});

describe("a job priced from the tool's last finished run", () => {
  it("reads the timing the real census wrote as it ended, names it, and takes the wall budget from it", () => {
    const runs = join(top, "runs");
    const lab = join(runs, "stub", "lab");
    mkdirSync(lab, { recursive: true });
    const r = spawnSync(process.execPath, ["packages/discover/bin/census.ts", "--game", "stub", "--runs", "2", "--per", "2", "--cards", "scaffold_heavy", "--players", "strongest", "--workers", "1", "--no-cache", "--out", join(lab, "census.json")], { cwd: YARD, encoding: "utf8", env: { ...process.env, YARD_MACHINE: "" }, timeout: 900_000 });
    expect(r.status, `${r.stdout}\n${r.stderr}`.slice(-2000)).toBe(0);
    const timingFile = join(lab, "census.timing.json");
    expect(existsSync(timingFile)).toBe(true);
    const t = JSON.parse(readFileSync(timingFile, "utf8")) as { machine: string; threadSeconds: number; chunks: { total: number; played: number }; perChunk: { mean: number } };
    expect(t.machine).toBe("here");
    expect(t.chunks.played).toBeGreaterThan(0);
    // No machines file: every chunk runs here, as before.
    process.env["YARD_MACHINES"] = join(top, "no-machines.json");
    const census = labChunks("stub", runs).find((c) => c.id === "census")!;
    const spec = parseSpec({ what: "a gate's measures", fixed: 1, of: "measures", arms: 1, chunks: [census], chunkThreadSeconds: 1800, workers: 2, wallBudget: 6 * 3600 }, "test");
    const out = join(runs, "stub", "jobs", "T5", "r1", "gate", "abc.json");
    const { place } = jobPlace({ repo: top, game: "stub", out, chunks: join(runs, "stub", "jobs", "T5", "r1", "gate", "abc"), spec, done: [], hereSlots: 8 });
    const c = place.chunks[0]!;
    expect(c.from).toBe("timing");
    expect(c.threadSeconds).toBeCloseTo(t.perChunk.mean * t.chunks.total, 6);
    expect(c.source).toMatch(/^from the census of \d{4}-\d\d-\d\d \(here, 1 worker/);
    expect(place.options.map((o) => o.name)).toEqual(["here"]);
    expect(place.at.name).toBe("here");
    expect(place.wallBudget).toBe(Math.max(BUDGET_FLOOR_S, BUDGET_MARGIN * place.at.wallSeconds));
    expect(place.lines.join("\n")).not.toContain("no chunk has an earlier run");
  }, 900_000);
});
