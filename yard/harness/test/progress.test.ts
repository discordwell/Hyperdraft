// Where a long measure stands, as the runner reads it (harness unit HW, gap 2; run/progress.ts). The file is the one the
// lab tools write (builder B's packages/sim/src/progress.ts, version 1); planted here in its shape.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { type Progress, chunksOfOut, jobProgressAt, measuresNow, progressLines, progressOf, readProgress } from "../run/progress.ts";

const root = mkdtempSync(join(tmpdir(), "yard-hw-progress-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const NOW = "2026-12-13T15:00:00.000Z";
const at = (minutesAgo: number) => new Date(Date.parse(NOW) - minutesAgo * 60_000).toISOString();
const base: Progress = { version: 1, tool: "discover:growth", game: "probe", pid: process.pid, started: at(300), updated: at(0), state: "running", total: 200, done: 199, cached: 12, running: [{ key: "growth:temper:1990-1999", arm: "with Temper", seeds: [1990, 1999], started: at(310), seconds: 18_600 }], fence: { basis: 199, q1: 80, q3: 100, iqr: 20, stuck: 300, stop: 1000 }, fenceWhy: null, stuck: [], stopped: null, error: null };

describe("a progress file's path", () => {
  it("is the command's --progress, else its --out with .progress.json, else none", () => {
    expect(progressOf(["growth.ts", "--out", "runs/probe/lab/growth.json"], "/y")).toBe("/y/runs/probe/lab/growth.progress.json");
    expect(progressOf(["growth.ts", "--out", "x.json", "--progress", "p.json"], "/y")).toBe("/y/p.json");
    expect(progressOf(["step.ts", "--out", "{out}"], "/y")).toBeNull();
    expect(progressOf(["growth.ts"], "/y")).toBeNull();
    expect(chunksOfOut("/r/probe/results/T5/r2/p0.json")).toBe("/r/probe/jobs/T5/r2/p0");
    expect(chunksOfOut("/r/probe/jobs/A3/r1/gate/abc123.json")).toBe("/r/probe/jobs/A3/r1/gate/abc123");
  });
});

describe("where a measure stands, in lines", () => {
  it("says the count and the oldest running chunk with its age, from its start", () => {
    expect(progressLines(base, NOW)).toEqual([
      "discover:growth: 199 of 200 chunks done (12 from the cache); oldest running growth:temper:1990-1999 (with Temper, seeds 1990 to 1999) for 5.2 h",
      "  a chunk is stuck past 5 min (the fence over 199 finished chunks, Q3 100 s), and stopped past 17 min",
    ]);
  });

  it("names a stuck chunk with the command that plays it alone; a stopped measure with its fault", () => {
    const replay = "pnpm discover:chunks one --game probe --key growth:temper:1990-1999";
    const stuck = progressLines({ ...base, stuck: [{ key: "growth:temper:1990-1999", arm: "with Temper", seeds: [1990, 1999], seconds: 400, replay }] }, NOW);
    expect(stuck.at(-1)).toBe(`  STUCK: chunk growth:temper:1990-1999 (with Temper, seeds 1990 to 1999) running 5.2 h; it plays alone with: ${replay}`);
    const stopped = progressLines({ ...base, state: "stopped", stopped: { fault: "lab.chunk-stuck", key: "growth:temper:1990-1999", arm: "with Temper", seeds: [1990, 1999], seconds: 1100, replay } }, NOW);
    expect(stopped).toEqual([`discover:growth: 199 of 200 chunks done (12 from the cache); STOPPED (lab.chunk-stuck): chunk growth:temper:1990-1999 (with Temper, seeds 1990 to 1999) ran 18 min, past the hard bound of 17 min. It plays alone with: ${replay}`]);
  });

  it("says a writer that is gone stopped without a word, and a fence not drawn yet why", () => {
    const silent = progressLines({ ...base, pid: 1, updated: at(10), fence: null, fenceWhy: "4 of 10 chunks played" }, NOW, () => false);
    expect(silent[0]).toContain("; STOPPED WITHOUT A WORD: process 1 is gone, last heard 10 min ago");
    expect(silent[1]).toBe("  no stuck fence yet: 4 of 10 chunks played");
    expect(progressLines({ ...base, fence: { ...base.fence!, stop: null }, fenceWhy: "too few chunks to stop on" }, NOW)[1]).toBe("  a chunk is stuck past 5 min (the fence over 199 finished chunks, Q3 100 s); no stop yet: too few chunks to stop on");
  });

  it("lists a lab tool still writing in the run's lab folder, and none that is done", () => {
    const dir = join(root, "runs", "probe");
    mkdirSync(join(dir, "lab"), { recursive: true });
    writeFileSync(join(dir, "lab", "growth.progress.json"), JSON.stringify(base));
    writeFileSync(join(dir, "lab", "census.progress.json"), JSON.stringify({ ...base, tool: "discover:census", state: "done", done: 200 }));
    expect(readProgress(join(dir, "lab", "growth.progress.json"))?.done).toBe(199);
    const lines = measuresNow(dir, [], NOW);
    expect(lines[0]).toBe("- discover:growth: 199 of 200 chunks done (12 from the cache); oldest running growth:temper:1990-1999 (with Temper, seeds 1990 to 1999) for 5.2 h (lab/growth.progress.json)");
    expect(lines.some((l) => l.includes("census"))).toBe(false);
  });
});

// Harness unit HX (HX-4): a job's own progress file moved beside its chunks' folder; a job a runner from before started
// and still running across the merge is read where it writes.
describe("a job's own progress file", () => {
  it("is read beside its chunks, or inside them for a job started before the move", () => {
    const chunks = join(root, "moved", "jobs", "T5", "r1", "gate", "abc");
    mkdirSync(chunks, { recursive: true });
    expect(jobProgressAt(chunks)).toBe(`${chunks}.progress.json`);
    writeFileSync(join(chunks, "progress.json"), "{}");
    expect(jobProgressAt(chunks)).toBe(join(chunks, "progress.json"));
    writeFileSync(`${chunks}.progress.json`, "{}");
    expect(jobProgressAt(chunks)).toBe(`${chunks}.progress.json`);
  });
});
