// The strength measure's place in a run (2026-12-10). `advance` runs a stage's job in
// the stage's lane (cmd/advance.ts launchOf) and its gate with `yard check --runs <the run folder>`: T5's measure, left
// in the lane's own runs folder, was never read by the gate, which measured again. The job now writes where the gate
// reads. And the measure's cache of fights, megabytes a game, stays out of the run's record, which `advance` commits
// whole (run/run-folder.ts), while the result itself is kept.

import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { strengthPath } from "../checks/bold/strength-result.ts";
import type { Ctx } from "../checks/types.ts";
import { causeChunk, labChunks, strengthChunk } from "../jobs/T5.job.ts";
import { labPath, playerCausePath } from "../checks/content/lab-result.ts";

const YARD = resolve(import.meta.dirname, "../..");

describe("the strength measure in a run", () => {
  it("is written by T5's job where the stage's gate reads it", () => {
    const runs = resolve("/a/run/folder");
    const cmd = strengthChunk("g", runs).cmd;
    expect(cmd).toContain("--out");
    // The gate's check runs in the lane (its root) and reads the run folder it is given.
    expect(cmd[cmd.indexOf("--out") + 1]).toBe(strengthPath({ gameId: "g", runs, root: resolve("/the/lane/yard") } as Ctx));
  });

  it("reads whether the census's player is the cause where the checks read it, by the census's own player", () => {
    const runs = resolve("/the/run/folder");
    const c = causeChunk("g", runs, ["--bot", "t2", "--policy", "prior"]);
    expect(c.id).toBe("player-cause");
    // Through the chunk that stamps it with the engine and the players it was read by (the HT check, 2026-12-11).
    expect(c.cmd.slice(1, 7)).toEqual(["harness/jobs/cause-chunk.ts", "--", "--game", "g", "--bot", "t2"]);
    expect(c.cmd).toContain("--hard");
    expect(c.cmd[c.cmd.indexOf("--out") + 1]).toBe(playerCausePath({ gameId: "g", runs, root: resolve("/the/lane/yard") } as Ctx));
    expect(c.cmd.slice(-2)).toEqual(["--summary", "{out}"]);
  });

  it("writes the census, the growth measure, the boss reading and the pool census where their checks read them, the census first", () => {
    const runs = resolve("/a/run/folder");
    const chunks = labChunks("g", runs);
    expect(chunks.map((c) => c.id)).toEqual(["census", "growth", "boss", "pool-seen"]);
    for (const c of chunks) expect(c.cmd[c.cmd.indexOf("--out") + 1]).toBe(labPath({ gameId: "g", runs, root: resolve("/the/lane/yard") } as Ctx, c.id as "census"));
  });

  it("keeps its cache of fights out of the run's record, and its result in it", () => {
    const ignored = (p: string): boolean => spawnSync("git", ["check-ignore", "--no-index", "-q", p], { cwd: YARD }).status === 0;
    expect(ignored("runs/g/lab/strength-cache/cache.jsonl")).toBe(true);
    expect(ignored("runs/g/lab/routes-cache/cache.jsonl")).toBe(true);
    expect(ignored("runs/g/lab/strength.json")).toBe(false);
    expect(ignored("runs/g/lab/strength.md")).toBe(false);
    expect(ignored("runs/g/lab/census-cache/cache.jsonl")).toBe(true);
    expect(ignored("runs/g/lab/growth-cache/cache.jsonl")).toBe(true);
    expect(ignored("runs/g/lab/pool-seen-cache/cache.jsonl")).toBe(true);
    for (const f of ["census.json", "census.md", "lift.json", "growth.json", "boss.json", "pool-seen.json"]) expect(ignored(`runs/g/lab/${f}`)).toBe(false);
    // A measure's progress file and the jobs it keeps for a replay, which name this machine's folders (the HW check,
    // 2026-12-13: a stopped census left its chunk's job, holding the game module's absolute path, for the record).
    expect(ignored("runs/g/lab/census.progress.json")).toBe(true);
    expect(ignored("runs/g/lab/census.progress.json.4242.tmp")).toBe(true);
    expect(ignored("runs/g/lab/census.chunks/mxm850ud-hedz81.json")).toBe(true);
  });
});
