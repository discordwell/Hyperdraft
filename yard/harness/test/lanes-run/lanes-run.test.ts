// N6's check: `yard advance` runs every stage in its lane. On scratch repositories with a bare remote and the stub
// runtime of N1's dry run (no agent and no model call runs):
//
//   - a session killed while a stage's end tries the game in the lane carries on from disk
//   - advance run twice changes nothing: not the run folder, the lanes, the refs or the remote
//   - a late row written between the agents' last read and the collection is carried by the next stage and taken,
//     not red, and the stage that could not read it lands
//   - a stage set aside while it holds its lane (a step back, a renewal) keeps its work and resumes it
//   - a brief names its lane and the command that finds it, and no folder of this machine
//
// The whole graph through real lanes is N1's dry run (harness/test/dryrun), whose stub session now works in them.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { main as note } from "../../cmd/note.ts";
import { noteStates } from "../../brief/late-notes.ts";
import type { JournalRow } from "../../run/journal.ts";
import { laneWorktree, readRecord } from "../../run/lanes.ts";
import { openFound } from "../../run/found.ts";
import { processesUnder } from "../../run/procs.ts";
import { checkpoint, endStage, parkStage, startStage } from "../../run/stage.ts";
import { DryRun, drive, step } from "../dryrun/session.ts";
import { CONFIG_DIR, run as git } from "../stage/scratch.ts";
import { laneRepo } from "./repo.ts";
import { YARD } from "../toy.ts";

const made: DryRun[] = [];
const dry = (...a: ConstructorParameters<typeof DryRun>): DryRun => {
  const r = new DryRun(...a);
  made.push(r);
  return r;
};
afterAll(() => {
  made.forEach((r) => r.remove());
  rmSync(CONFIG_DIR, { recursive: true, force: true });
});

const collect = (fails: string[]) => (ok: boolean, what: string) => void (ok || fails.push(what));
const ofKind = (j: readonly JournalRow[], event: string) => j.filter((r) => r.event === event);
const merged = (r: DryRun, stage: string) => ofKind(r.journal(), "merge").some((x) => x.stage === stage);
const show = (r: DryRun, rev: string, path: string) => git(r.lanes.repo, ["show", `${rev}:${path}`], true);
const head = (cwd: string) => git(cwd, ["rev-parse", "main"]).trim();
const yard = (args: readonly string[]) => spawnSync(process.execPath, [join(YARD, "harness/bin/yard.ts"), ...args], { cwd: YARD, encoding: "utf8" });
const quiet = async <T>(f: () => Promise<T>): Promise<T> => {
  const { log, error } = console;
  console.log = () => {};
  console.error = () => {};
  try {
    return await f();
  } finally {
    console.log = log;
    console.error = error;
  }
};

describe("a killed session", () => {
  it("carries on from disk when it was killed while a stage's end tried the game in the lane", async () => {
    const run = dry({ name: "killed mid-lane", stops: [], verdicts: {}, work: {} }, [], { laneTwice: true });
    const fails: string[] = [];
    for (let i = 0; i < 40 && run.state().stages["T2"]!.status !== "running"; i++) await step(run, collect(fails));
    expect(run.state().stages["T2"]!.status).toBe("running");

    // The session runs advance, which collects T2 and runs its end; it dies while the game is tried.
    run.lanes.playable("wait 60000");
    const tried = run.lanes.runsOf("playable").length;
    const child = spawn(process.execPath, [join(YARD, "harness/bin/yard.ts"), "advance", "--game", run.game, "--runs", run.runs, "--repo", run.lanes.repo, "--harness", run.harness.dir, "--claude", run.claude, "--now", run.now(), "--workers", "1"], { cwd: YARD, env: { ...process.env, ...run.env() }, stdio: "ignore" });
    for (let i = 0; i < 1200 && run.lanes.runsOf("playable").length === tried; i++) await new Promise((r) => setTimeout(r, 50));
    expect(run.lanes.runsOf("playable").length).toBeGreaterThan(tried);
    child.kill("SIGKILL");
    await new Promise((done) => child.on("exit", done));
    const lane = run.lanes.lanes["gameplay"]!;
    const orphans = processesUnder([lane], []);
    expect(orphans.length).toBeGreaterThan(0);
    expect(run.state().stages["T2"]!.status).toBe("gating");
    expect(readRecord(run.lanes.repo, run.game, "gameplay")).toMatchObject({ state: "held", stage: "T2" });
    run.lanes.playable("pass");

    // A new session, with nothing but the run folder and the lanes on disk.
    await drive(run, collect(fails), () => merged(run, "T6"));
    expect(fails).toEqual([]);
    for (const p of orphans) expect(() => process.kill(p.pid, 0)).toThrow();
    expect(ofKind(run.journal(), "merge").find((r) => r.stage === "T2")).toMatchObject({ round: 1 });
    expect(ofKind(run.journal(), "round").some((r) => r.stage === "T2")).toBe(false);
    expect(readFileSync(join(run.dir, "results", "T2", "r1", "stage-end.log"), "utf8")).toMatch(/stopped the playable test of T2 \(process \d+\), which a killed advance left running/);
    const keys = run.journal().map((r) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(show(run, "main", "yard/games/probe/content/T2-r1-p0.md")).not.toBe("");
    expect(head(run.lanes.remote)).toBe(head(run.lanes.repo));
  });
});

describe("a late row written after the agents' last read", () => {
  it("does not fail the stage that could not read it; the next stage carries it and takes it; it is never red", async () => {
    const run = dry({ name: "a late row", stops: [], verdicts: {}, work: { "T2:1": { takes: ["LN1"] } } }, [], { laneTwice: true });
    const fails: string[] = [];
    for (let i = 0; i < 40 && run.state().stages["T1"]!.status !== "running"; i++) await step(run, collect(fails));
    // T1's agents read the file as they started and returned; the row arrives before advance collects them.
    const launched = ofKind(run.journal(), "started").find((r) => r.stage === "T1")!.at;
    const between = new Date((Date.parse(launched) + Date.parse(run.now())) / 2).toISOString();
    expect(await quiet(() => note(["--game", run.game, "--runs", run.runs, "--now", between, "--by", "owner", "--mark", "instruction", "--binding", "kept", "Every enemy has a picture of its own."]))).toBe(0);

    await drive(run, collect(fails), () => merged(run, "T1"));
    expect(ofKind(run.journal(), "merge").find((r) => r.stage === "T1")).toMatchObject({ round: 1 });
    const p0 = JSON.parse(readFileSync(join(run.dir, "results", "T1", "r1", "p0.json"), "utf8")) as { late_notes?: unknown };
    expect(p0.late_notes).toBeUndefined();
    expect(noteStates(run.dir, run.journal()).map((n) => [n.row.id, n.state, n.owed])).toEqual([["LN1", "open", true]]);

    // T2 is the first launched after it: its briefs carry it, and its agents take it.
    await drive(run, collect(fails), () => merged(run, "T2"));
    const briefs = join(run.dir, "briefs", "T2", "r1", "p0");
    for (const f of readdirSync(briefs)) expect(readFileSync(join(briefs, f), "utf8"), f).toContain("`LN1` is in `run/late-notes.md` now.");
    expect(ofKind(run.journal(), "note").filter((r) => r.key.startsWith("note-"))).toEqual([expect.objectContaining({ key: "note-taken|LN1", by: ["T2 r1 p0"] })]);
    expect(run.outs.every((o) => o.notes.length === 0)).toBe(true);
    expect(fails).toEqual([]);
  });

  it("is red when the round launched after it returns without listing it, which that round's landing says and holds nothing for", async () => {
    const run = dry({ name: "a late row left out", stops: [], verdicts: {}, work: { "T2:1": { reads: false } } });
    const fails: string[] = [];
    for (let i = 0; i < 40 && run.state().stages["T1"]!.status !== "running"; i++) await step(run, collect(fails));
    const launched = ofKind(run.journal(), "started").find((r) => r.stage === "T1")!.at;
    await quiet(() => note(["--game", run.game, "--runs", run.runs, "--now", new Date((Date.parse(launched) + Date.parse(run.now())) / 2).toISOString(), "--by", "owner", "Every enemy has a picture of its own."]));
    await drive(run, collect(fails), () => merged(run, "T2"));
    for (const stage of ["T1", "T2"]) expect(ofKind(run.journal(), "merge").find((r) => r.stage === stage)).toMatchObject({ round: 1 });
    expect(openFound(run.state()).find((f) => f.id === "late-note.unlisted")).toMatchObject({ stage: "T2", what: expect.stringMatching(/row LN1 /) });
    expect((await run.advance()).notes[0]).toMatch(/^red: late note LN1 /);
    expect(fails).toEqual([]);
  });
});

describe("a stage set aside in its lane", () => {
  it("is parked with its work committed on its branch; another stage runs in the lane; its next start resumes its work", async () => {
    const s = laneRepo();
    try {
      const a = (stage: string) => ({ repo: s.repo, game: "probe", stage });
      expect(startStage(a("A3")).ok).toBe(true);
      // The probe game's own gameplay lane, made at its first start.
      const gameplay = laneWorktree(s.repo, "probe", "gameplay")!;
      // A round's work, not yet in a checkpoint, and a file of another lane, which parking must not commit.
      writeFileSync(join(gameplay, "yard/packages/sim/src/pool-a3.ts"), "export const a3 = 1;\n");
      writeFileSync(join(gameplay, "yard/packages/wiki/src/stray.ts"), "export const stray = 1;\n");
      const refused = parkStage(a("A3"));
      expect([refused.ok, refused.faults.map((f) => f.code)]).toEqual([false, ["lane.dirty"]]);
      rmSync(join(gameplay, "yard/packages/wiki/src/stray.ts"));
      expect(parkStage(a("A3")).ok).toBe(true);
      expect(readRecord(s.repo, "probe", "gameplay")?.state).toBe("free");
      expect(git(s.repo, ["show", "yard/probe/A3:yard/packages/sim/src/pool-a3.ts"])).toBe("export const a3 = 1;\n");
      // Another stage takes the lane from the trunk, without A3's work, and merges.
      expect(startStage(a("A4")).ok).toBe(true);
      expect(existsSync(join(gameplay, "yard/packages/sim/src/pool-a3.ts"))).toBe(false);
      writeFileSync(join(gameplay, "yard/packages/sim/src/pool-a4.ts"), "export const a4 = 1;\n");
      checkpoint({ ...a("A4"), unit: "a4", paths: ["yard/packages/sim/src"] });
      expect((await endStage({ ...a("A4"), runs: null })).state).toBe("landed");
      // A3 starts again on its own branch, and its end carries both stages' work to the trunk.
      const again = startStage(a("A3"));
      expect(again.lines[0]).toMatch(/resuming its earlier work/);
      expect(readFileSync(join(gameplay, "yard/packages/sim/src/pool-a3.ts"), "utf8")).toBe("export const a3 = 1;\n");
      expect((await endStage({ ...a("A3"), runs: null })).state).toBe("landed");
      for (const f of ["pool-a3.ts", "pool-a4.ts"]) expect(git(s.repo, ["show", `main:yard/packages/sim/src/${f}`], true), f).not.toBe("");
      expect(head(s.remote)).toBe(head(s.repo));
    } finally {
      s.remove();
    }
  });
});

describe("a brief and its lane", () => {
  it("names the lane and the command that prints its folder; `yard stage where` prints it while the stage holds it", async () => {
    const run = dry({ name: "where", stops: [], verdicts: {}, work: {} });
    const fails: string[] = [];
    for (let i = 0; i < 40 && run.state().stages["T2"]!.status !== "running"; i++) await step(run, collect(fails));
    const brief = readFileSync(join(run.dir, "briefs", "T2", "r1", "p0", "synthesis.md"), "utf8");
    expect(brief.replace(/\s+/g, " ")).toContain("This stage works in the gameplay lane of `probe`. First, in the `yard/` folder of the checkout you start in, run `pnpm yard stage where T2 --game probe`. It prints the lane's folder. Work only there");
    for (const folder of [run.lanes.root, run.runs, homedir()]) expect(brief).not.toContain(folder);
    const where = yard(["stage", "where", "T2", "--game", run.game, "--repo", run.lanes.repo]);
    expect([where.status, where.stdout.trim()]).toEqual([0, run.lanes.lanes["gameplay"]]);
    const notHeld = yard(["stage", "where", "T3", "--game", run.game, "--repo", run.lanes.repo]);
    expect(notHeld.status).toBe(2);
    expect(notHeld.stderr).toMatch(/T3 holds no lane/);
    // The game's own lanes: the words lane T1 made, the gameplay lane T2 holds, the others not made yet (HM).
    expect(readFileSync(join(run.dir, "STATUS.md"), "utf8")).toContain("Lanes: gameplay held by T2, graphics not made yet, words free, harness not made yet.");
    expect(fails).toEqual([]);
  });
});
