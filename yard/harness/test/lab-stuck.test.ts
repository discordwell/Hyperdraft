// A check that reads a lab measure fails with the chunk the measure stopped on (harness unit HW-b, gap 2): on
// 2026-12-13 the second game's growth measure stood five hours on its last chunk and its gate waited nine. The measure
// now stops such a chunk and writes it in its progress file (sim progress.ts); the check names it with the command that
// plays it alone, whether a result of an older run is beside it or none is.

import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Verdict } from "../checks/types.ts";
import growth from "../checks/balance/growth-pays.check.ts";
import { soundGrowth } from "../plants/balance/growth-base.ts";
import { plantLab } from "../plants/content/census-base.ts";
import { game as scaffold } from "../scaffold/content/index.ts";

const game = scaffold as unknown as Game;
const root = mkdtempSync(join(tmpdir(), "yard-lab-stuck-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: "test" };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

const REPLAY = "node packages/discover/bin/chunks.ts one runs/stub/lab/growth.chunks/x.json";
const stopped = {
  version: 1, tool: "discover:growth", game: "stub", pid: 1, started: "2026-12-13T00:00:00.000Z", updated: "2026-12-13T05:00:00.000Z",
  state: "stopped", total: 200, done: 199, cached: 120, running: [],
  fence: { basis: 199, q1: 40, q3: 60, iqr: 20, stuck: 180, stop: 600 }, fenceWhy: null, stuck: [],
  stopped: { fault: "lab.chunk-stuck", key: "census 199", arm: "strongest:draft:random", seeds: [1001200, 1001209], seconds: 640, replay: REPLAY },
  error: null,
};

describe("a lab measure stopped on a stuck chunk", () => {
  it("fails the check that reads it with the chunk and its replay, beside an older result", async () => {
    const r = soundGrowth(game, "stub", { "draft:first": -0.3, "draft:random": -0.2, "draft:table": 0.15, "dead:1": -0.1, "live:1": 0.05 });
    const planted = plantLab(ctx, "stuck-old", "growth", r);
    writeFileSync(join(planted.runs!, "stub", "lab", "growth.progress.json"), JSON.stringify(stopped));
    const v = await growth.run(game, planted);
    expect(codes(v)).toContain("lab.chunk-stuck");
    expect(v.state).not.toBe("pass");
    const f = v.faults!.find((x) => x.code === "lab.chunk-stuck")!;
    expect(f.message).toMatch(/chunk census 199 \(arm strongest:draft:random, seeds 1001200 to 1001209\) ran 640 s, past the bound of 600 s its 199 finished fellows set .* with 199 of 200 chunks done/);
    expect(f.fix).toContain(REPLAY);
  });

  it("and with no result at all", async () => {
    const planted = plantLab(ctx, "stuck-none", "growth", {});
    rmSync(join(planted.runs!, "stub", "lab", "growth.json"));
    writeFileSync(join(planted.runs!, "stub", "lab", "growth.progress.json"), JSON.stringify(stopped));
    const v = await growth.run(game, planted);
    expect(codes(v)).toEqual(["content.no-growth", "lab.chunk-stuck"]);
  });
});
