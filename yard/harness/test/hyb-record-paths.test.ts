// A verdict names a run record from the yard folder, never the machine's absolute folder (harness unit HY, gap 2; builder
// B's readers). The repository is public, and the committed records under runs/ named the account's home folder: the
// job readers and the routes reader put the absolute file they read into every fault's path.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import { latestJobResult, recordShown, resultFaults } from "../checks/players/job-result.ts";
import { readRoutes } from "../checks/bold/routes-result.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const runs = mkdtempSync(join(tmpdir(), "yard-record-paths-"));
afterAll(() => rmSync(runs, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: join(runs, "elsewhere"), runs, stamp: STAMP, workers: 1, plant: null };
const absolute = (p: string): boolean => p.startsWith("/") || /^[A-Za-z]:/.test(p);

describe("a run record's path in a verdict", () => {
  it("a job's result and its faults are named from the yard folder", () => {
    expect(resultFaults(latestJobResult(runs, "stub", "T5"), { runs, game: "stub", stage: "T5", row: "L1", listed: [] }).faults[0]!.path).toBe("runs/stub/results/T5");
    mkdirSync(join(runs, "stub", "results", "T5", "r1"), { recursive: true });
    writeFileSync(join(runs, "stub", "results", "T5", "r1", "p0.json"), JSON.stringify({ job: { game: "stub", stage: "T5", complete: false, done: 1, of: 2 } }));
    const got = latestJobResult(runs, "stub", "T5")!;
    expect(got.file).toBe("runs/stub/results/T5/r1/p0.json");
    const f = resultFaults(got, { runs, game: "stub", stage: "T5", row: "L1", listed: [] }).faults;
    expect(f.map((x) => x.path)).toEqual(["runs/stub/results/T5/r1/p0.json"]);
  });

  it("the routes reader names its file from the yard folder", async () => {
    const r = await readRoutes(scaffold as unknown as Game, ctx, "L1", false);
    expect(r.file).toBe("runs/stub/lab/routes.json");
    expect(r.faults.every((f) => !absolute(f.path))).toBe(true);
  });

  it("a path outside the runs folder keeps only its last parts", () => {
    expect(recordShown("/a/b/runs", "/a/b/runs/x/lab/y.json")).toBe("runs/x/lab/y.json");
    expect(absolute(recordShown("/a/b/runs", "/c/d/e/f/g.json"))).toBe(false);
  });
});
