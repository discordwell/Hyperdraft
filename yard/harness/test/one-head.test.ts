// The one-head gate (the HD check, 2026-12-09: "no check reads the one-head jobs' results"; in its walk F6's gate passed
// although its job's `yard check --all` never ran). `jobs.one-head` reads the join's, the variants' and the integration's
// job results: it passes a sound one, fails one that is missing, and catches each of its plants.

import { holdsStage } from "../checks/registry.ts";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import type { Ctx, Game, Plant, Verdict } from "../checks/types.ts";
import oneHead, { jobShape } from "../checks/jobs/one-head.check.ts";
import red from "../plants/jobs/one-head-red.plant.ts";
import unrun from "../plants/jobs/one-head-unrun.plant.ts";
import twoHeads from "../plants/jobs/one-head-two-heads.plant.ts";
import refused from "../plants/jobs/one-head-refused.plant.ts";
import variantStalls from "../plants/jobs/one-head-variant-stalls.plant.ts";
import stale from "../plants/jobs/one-head-stale.plant.ts";
import unsignedPlant from "../plants/jobs/one-head-unsigned.plant.ts";
import { plantHead, signed, soundHead, withVariants } from "../plants/jobs/head-base.ts";
import { treeAt } from "../jobs/tree.ts";
import { plantResult } from "../plants/players/job-base.ts";
import { openHarness } from "../checks/registry.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { YARD } from "./toy.ts";

const game = scaffold as unknown as Game;
// The gate's root: a git checkout laid out as a yard folder, with three commits: code, a code change, a note.
const root = mkdtempSync(join(tmpdir(), "yard-one-head-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const git = (...args: string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr);
  return r.stdout.trim();
};
const commit = (file: string, text: string): string => {
  mkdirSync(join(root, file, ".."), { recursive: true });
  writeFileSync(join(root, file), text);
  git("add", "-A");
  git("commit", "-q", "-m", file);
  return git("rev-parse", "HEAD");
};
git("init", "-q");
writeFileSync(join(root, ".gitignore"), "loops/.cache/\n");
const FIRST = commit("code.ts", "export const a = 1;\n");
const CHANGED = commit("code.ts", "export const a = 2;\n");
const NOTED = commit("notes/n.md", "a note\n");
const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "t", contentHash: "t", commit: "t", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root, stamp: STAMP, workers: 1, plant: null };
const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code).sort();

describe("jobs.one-head", () => {
  it("is registered at the join, the variants and the integration", async () => {
    const h = await openHarness(join(YARD, "harness"));
    expect(h.registry.refused.filter((r) => r.id.startsWith("jobs."))).toEqual([]);
    expect(h.registry.checks.get("jobs.one-head")?.stages).toEqual(["J1", "F4", "F6"]);
  });

  it("reads the job each stage defines for the game now", async () => {
    const j1 = await jobShape("J1", "stub", game);
    // The art top-up writes pictures into the tree: it runs before the head is read.
    expect("steps" in j1 && j1.steps).toEqual(["art", "game", "gfx", "gfx-input", "build", "pilot", "full"]);
    const f6 = await jobShape("F6", "stub", game);
    expect("steps" in f6 && f6.steps).toEqual(["game", "gfx", "gfx-input", "checks", "scorecard", "build", "full"]);
    const f4 = await jobShape("F4", "stub", withVariants(game));
    expect("measured" in f4 && f4.measured.length).toBe(8);
    expect(await jobShape("F4", "stub", game)).toEqual({ why: expect.stringContaining("lists no variant") });
  });

  it("passes a sound result at each stage, listing the refusals it knows for the seats", async () => {
    for (const stage of ["J1", "F6"] as const) {
      const v = await oneHead.run(game, await plantHead(game, ctx, `sound-${stage}`, stage));
      expect(codes(v), stage).toEqual([]);
      expect(v.state).toBe("pass");
      // A shell game's join refuses nothing: its pilot is a step.
      expect(v.evidence).toMatch(stage === "J1" ? /one head, the tree this gate reads at [0-9a-f]{12}; \d+ of \d+ steps green; no fault/ : /one head, the tree this gate reads at [0-9a-f]{12}; \d+ of \d+ steps green; not measured by the job, for the seats/);
    }
    const g = withVariants(game);
    expect(codes(await oneHead.run(g, await plantHead(g, ctx, "sound-F4", "F4")))).toEqual([]);
  });

  it("fails the walk's F6: no result of the job", async () => {
    const v = await oneHead.run(game, { ...ctx, stage: "F6", runs: join(root, "none") });
    expect(v.state).toBe("fail");
    expect(codes(v)).toEqual(["players.no-result"]);
  });

  it("with no stage (F6's own `yard check --all`) reads the join's and the variants' results, not F6's", async () => {
    const g = withVariants(game);
    const at = await plantHead(g, ctx, "all", "J1");
    const f4 = signed(ctx, await soundHead(g, ctx, "F4"));
    plantResult({ ...ctx }, "all-f4", "F4", f4);
    // Both results in one runs folder: the J1 plant's folder, with F4's written beside it.
    const { mkdirSync, writeFileSync } = await import("node:fs");
    mkdirSync(join(at.runs!, "stub", "results", "F4", "r1"), { recursive: true });
    writeFileSync(join(at.runs!, "stub", "results", "F4", "r1", "p0.json"), JSON.stringify(f4));
    const v = await oneHead.run(g, { ...at, stage: null });
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/J1's job result.*F4's job result/);
    const none = await oneHead.run(g, { ...ctx, stage: null, runs: join(root, "none") });
    expect(codes(none)).toEqual(["players.no-result", "players.no-result"]);
  });

  // The HE check, 2026-12-09: the gate knew JOIN_LACKS for every game, so a shell game's join that refused its pilot
  // (a step there) was listed for the seats; and another job's result in the folder threw on its missing head.
  it("knows only the refusals of the job as built for the game", async () => {
    const j1 = await jobShape("J1", "stub", game);
    expect("known" in j1 && j1.known).toEqual([]);
    const at = await plantHead(game, ctx, "pilot-refused", "J1", undefined, () => [{ part: "one model pilot on the first twenty minutes in the browser", tool: "a model pilot" }]);
    const v = await oneHead.run(game, { ...at, stage: "J1" });
    expect(codes(v)).toEqual(["jobs.refused"]);
  });

  it("fails another job's result in its folder by name, without throwing", async () => {
    const at = plantResult(ctx, "ladder-in-j1", "J1", signed(ctx, { job: { stage: "A5", round: 1, game: "stub", complete: true, bill: { seeds: 300 } }, measured: { rungs: [] } }));
    const v = await oneHead.run(game, { ...at, stage: "J1" });
    expect(codes(v)).toEqual(["jobs.no-steps", "players.other-result"]);
  });

  it("passes a result measured at an ancestor when only the run's records changed since", async () => {
    expect(git("rev-parse", "HEAD")).toBe(NOTED);
    const at = await plantHead(game, ctx, "ancestor", "J1", (r) => ({ ...r, head: CHANGED, tree: treeAt(root, CHANGED) }));
    const v = await oneHead.run(game, { ...at, stage: "J1" });
    expect(codes(v)).toEqual([]);
    expect(v.evidence).toMatch(/the tree this gate reads at/);
  });

  // The HF check, 2026-12-09: J1.md and F6.md run the reader stage last, on the job's build; the answers and the
  // calibration it wrote under games/<id>/readers/ sent a sound result stale, so every J1 and F6 ran its job twice.
  it("passes a result when the reader stage wrote the game's reader cache after the job", async () => {
    const at = await plantHead(game, ctx, "readers-after", "J1");
    const readers = join(root, "games", "stub", "readers");
    mkdirSync(readers, { recursive: true });
    writeFileSync(join(readers, "answers.jsonl"), "{}\n");
    writeFileSync(join(readers, "calibration.json"), "[]\n");
    try {
      expect(codes(await oneHead.run(game, { ...at, stage: "J1" }))).toEqual([]);
      // The game's other files are still read: a client change beside the cache is a change since.
      writeFileSync(join(root, "games", "stub", "client.ts"), "export const c = 1;\n");
      const v = await oneHead.run(game, { ...at, stage: "J1" });
      expect(codes(v)).toEqual(["jobs.stale"]);
      expect(v.faults![0]!.message).toMatch(/1 file its steps read changed since: games\/stub\/client.ts$/);
    } finally {
      rmSync(join(root, "games"), { recursive: true, force: true });
    }
  });

  it("fails a result measured at the gated head on files changed since, and one at a commit the repository lacks", async () => {
    const at = await plantHead(game, ctx, "dirty", "J1");
    writeFileSync(join(root, "code.ts"), "export const a = 3;\n");
    try {
      const v = await oneHead.run(game, { ...at, stage: "J1" });
      expect(codes(v)).toEqual(["jobs.stale"]);
      expect(v.faults![0]!.message).toMatch(/at this head .*1 file its steps read changed since: code.ts/);
    } finally {
      writeFileSync(join(root, "code.ts"), "export const a = 2;\n");
    }
    const other = await plantHead(game, ctx, "other", "J1", (r) => ({ ...r, head: "5f1c0de5f1c0de5f1c0de5f1c0de5f1c0de5f1c0" }));
    expect(codes(await oneHead.run(game, { ...other, stage: "J1" }))).toEqual(["jobs.other-head"]);
    // A result from before the job read its tree.
    const old = await plantHead(game, ctx, "no-tree", "J1", (r) => ({ ...r, tree: "" }));
    expect(codes(await oneHead.run(game, { ...old, stage: "J1" }))).toEqual(["jobs.no-tree"]);
  });

  it("does not hold the join's and the variants' heads to the head `--all` runs at", async () => {
    const at = await plantHead(game, ctx, "all-stale", "J1", (r) => ({ ...r, head: FIRST, tree: treeAt(root, FIRST) }));
    expect(codes(await oneHead.run(game, { ...at, stage: "J1" }))).toEqual(["jobs.stale"]);
    const v = await oneHead.run(game, { ...at, stage: null });
    expect(codes(v)).not.toContain("jobs.stale");
    expect(v.evidence).toMatch(/J1's job result .*: at [0-9a-f]{12}, one head; /);
  });

  it("counts only a result the job runner signed, of its own round", async () => {
    const r = signed(ctx, await soundHead(game, ctx, "J1"));
    const { sig: _sig, ...bare } = r as typeof r & { sig: string };
    expect(codes(await oneHead.run(game, { ...plantResult(ctx, "bare", "J1", bare), stage: "J1" }))).toEqual(["jobs.unsigned"]);
    const at = plantResult(ctx, "round", "J1", r);
    const file = join(at.runs!, "stub", "results", "J1", "r1", "p0.json");
    mkdirSync(join(at.runs!, "stub", "results", "J1", "r2"), { recursive: true });
    writeFileSync(join(at.runs!, "stub", "results", "J1", "r2", "p0.json"), readFileSync(file));
    expect(codes(await oneHead.run(game, { ...at, stage: "J1" }))).toEqual(["players.other-result"]);
  });

  it("fails a job unfinished or halted", async () => {
    const short = plantResult(ctx, "short", "J1", signed(ctx, { job: { stage: "J1", game: "stub", complete: false, done: 2, of: 7 } }));
    expect(codes(await oneHead.run(game, short))).toEqual(["players.unfinished"]);
  });

  for (const [p, want] of [
    [red, ["jobs.red"]],
    [unrun, ["jobs.not-run", "jobs.not-run"]],
    [twoHeads, ["jobs.two-heads"]],
    [refused, ["jobs.refused"]],
    [variantStalls, ["jobs.red"]],
    [stale, ["jobs.stale"]],
    [unsignedPlant, ["jobs.unsigned"]],
  ] as const satisfies readonly (readonly [Plant, readonly string[]])[])
    it(`fails its plant ${p.id}`, async () => {
      const made = await p.make(game, ctx);
      const v = await oneHead.run(made.game, made.ctx);
      expect(v.state).toBe("fail");
      expect(codes(v)).toEqual([...want]);
      // A loop red at one head holds the stage (LN385); a job not run, stale or refused gets one fix round and is carried.
      expect(holdsStage(oneHead, v)).toBe((want as readonly string[]).includes("jobs.red"));
    });
});
