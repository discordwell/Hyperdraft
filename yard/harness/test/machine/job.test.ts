// Jobs (BUILD.md N4a: "A job prints its bill, writes chunks and continues after a kill"; DESIGN 2.1, 2.5, 2.8, 3.6).
// The job runs chunks of a made-up measurement under a worker lock of the test's own, in the OS temp folder.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { type JobSpec, OVER_SLOTS_MARGIN, billLines, chunksFor, parseSpec, runJob } from "../../cmd/job.ts";
import { stoppedChunk } from "../../jobs/estimate.ts";
import { headJob } from "../../jobs/head.ts";
import { unsigned } from "../../checks/jobs/one-head.check.ts";
import { simOutOf } from "../../jobs/ladder.ts";
import { parseResult } from "../../run/state.ts";
import { YARD, alive, scratch, until } from "./scratch.ts";

const s = scratch("job");
afterAll(() => s.cleanup());

let lock = "";
let chunkScript = "";
beforeAll(() => {
  lock = s.dir("lock");
  process.env["YARD_LOCK_DIR"] = lock;
  process.env["YARD_LOCK_SLOTS"] = "2";
  // A made-up volume of 1 TiB, so a job here never reads this machine's disk: with under 5 GiB free (the floor) every
  // job refused, and the tests read the disk, not the job. The floor test gives its own small volume.
  process.env["YARD_TEST_VOLUME_BYTES"] = String(1024 ** 4);
  process.env["YARD_TEST_VOLUME_ROOT"] = s.root;
  // The key the results are signed with: the test's own, never this machine's.
  process.env["YARD_READER_KEY_FILE"] = join(s.root, "reader-key");
  // A chunk: logs that it ran, notes the worker lock's holders while it runs, sleeps, writes its seeds' "results".
  chunkScript = s.write(
    "chunk.cjs",
    `const fs = require("node:fs");
const [chunk, from, to, out, log, ms] = process.argv.slice(2);
fs.appendFileSync(log, chunk + " " + process.pid + "\\n");
const holders = fs.readdirSync(process.env.YARD_LOCK_DIR).filter((f) => f.endsWith(".json")).length;
setTimeout(() => {
  const seeds = []; for (let i = Number(from); i < Number(to); i++) seeds.push({ seed: i, won: i % 3 === 0 });
  fs.writeFileSync(out, JSON.stringify({ chunk, seeds, holders, covered: Boolean(process.env.YARD_LOCK_COVER), kind: process.env.YARD_LOCK_KIND, workers: Number(process.env.YARD_JOB_WORKERS) }));
}, Number(ms));`,
  );
});

const spec = (log: string, ms: number, n = 4, extra: Partial<JobSpec> = {}): JobSpec =>
  parseSpec(
    {
      what: "a made-up win rate over 40 seeds",
      arms: 1,
      seeds: 40,
      interval: "about 15 points either way",
      chunkThreadSeconds: 0.5,
      workers: 1,
      wallBudget: 120,
      cmd: [process.execPath, chunkScript, "{chunk}", "{from}", "{to}", "{out}", log, String(ms)],
      chunks: Array.from({ length: n }, (_, i) => ({ id: `c${i + 1}`, from: i * 10, to: i * 10 + 10 })),
      ...extra,
    },
    "test",
  );

const ran = (log: string): string[] => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => l.split(" ")[0]!) : []);

describe("the definition", () => {
  it("refuses a spec that does not say what it measures, its interval, or a command for a chunk", () => {
    expect(() => parseSpec({ arms: 1, seeds: 1, interval: "", chunks: [{ id: "a" }], cmd: ["x"], chunkThreadSeconds: 1, workers: 1, wallBudget: 1 }, "s")).toThrow(/'what'/);
    expect(() => parseSpec({ what: "w", arms: 1, seeds: 1, chunks: [{ id: "a" }], cmd: ["x"], chunkThreadSeconds: 1, workers: 1, wallBudget: 1 }, "s")).toThrow(/'interval'/);
    expect(() => parseSpec({ what: "w", arms: 1, seeds: 1, interval: "i", chunks: [{ id: "a" }], chunkThreadSeconds: 1, workers: 1, wallBudget: 1 }, "s")).toThrow(/no command/);
    expect(() => parseSpec({ what: "w", arms: 1, seeds: 1, interval: "i", chunks: [{ id: "a" }, { id: "a" }], cmd: ["x"], chunkThreadSeconds: 1, workers: 1, wallBudget: 1 }, "s")).toThrow(/twice/);
  });

  it("puts a stage's chunks beside its results, under jobs/, so the disk plan prunes them by round", () => {
    expect(chunksFor("/r/runs/toy/results/A5/r2/p0.json")).toBe("/r/runs/toy/jobs/A5/r2/p0");
    expect(chunksFor("/elsewhere/out.json")).toBe("/elsewhere/out.json.chunks");
  });
});

describe("a job", () => {
  it("prints its bill before it runs, writes one file a chunk under the worker lock, and a result advance reads", async () => {
    const log = join(s.dir("one"), "ran.log");
    const out = join(s.root, "one", "runs", "toy", "results", "A5", "r1", "p0.json");
    const lines: string[] = [];
    const r = await runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 50), chunks: chunksFor(out), cwd: s.root, print: (l) => lines.push(l) });
    expect(r).toEqual({ code: 0, done: 4, of: 4 });
    // The bill comes first, with its declared parts and the estimate.
    expect(lines[0]).toBe("job A5, round 1: a made-up win rate over 40 seeds");
    expect(lines[1]).toMatch(/1 arm x 40 seeds, expected interval about 15 points either way; 4 chunks on 1 worker each/);
    expect(lines[2]).toMatch(/estimate: 0\.00 thread-hours \(1 thread-seconds a chunk\)/);
    const dir = chunksFor(out);
    expect(readdirSync(dir).filter((f) => f.endsWith(".json")).sort()).toEqual(["c1.json", "c2.json", "c3.json", "c4.json"]);
    const c1 = JSON.parse(readFileSync(join(dir, "c1.json"), "utf8"));
    expect(c1.result.seeds).toHaveLength(10);
    // Under the lock: a holder was in the folder while the chunk ran, and the chunk was covered by its lease.
    expect(c1.result.holders).toBeGreaterThanOrEqual(1);
    expect(c1.result.covered).toBe(true);
    expect(c1.result.kind).toBe("measure");
    expect(c1.result.workers).toBe(1);
    const res = JSON.parse(readFileSync(out, "utf8"));
    expect(res.job.complete).toBe(true);
    expect(res.chunks.map((c: { id: string }) => c.id)).toEqual(["c1", "c2", "c3", "c4"]);
    expect(res.chunks[0].file).toBe("../../../jobs/A5/r1/p0/c1.json");
    expect(JSON.stringify(res)).not.toContain(s.root); // no absolute path in a file git tracks
    expect(parseResult(res)).toMatchObject({ halt: null, stopped: [] });
    expect(readdirSync(lock).filter((f) => f.endsWith(".json"))).toEqual([]); // every slot given back
  });

  // Harness unit HX, gap 1: a measuring job held its chunk's slots for the whole chunk and covered the tool, so the
  // tool's pools never gave a thread back to a stage's end that waited; a tool chunk now takes its own slots.
  it("runs a chunk whose tool takes its own slots uncovered, holding none itself, its claims a measure's", async () => {
    const log = join(s.dir("tool"), "ran.log");
    const out = join(s.root, "tool", "runs", "toy", "results", "T5", "r1", "p0.json");
    const base = spec(log, 50, 1);
    const r = await runJob({ stage: "T5", game: "toy", round: 1, out, spec: { ...base, workers: 2, chunks: base.chunks.map((c) => ({ ...c, slots: "tool" as const })) }, chunks: chunksFor(out), cwd: s.root, print: () => {} });
    expect(r.code).toBe(0);
    const c1 = JSON.parse(readFileSync(join(chunksFor(out), "c1.json"), "utf8"));
    expect(c1.result).toMatchObject({ covered: false, kind: "measure", holders: 0, workers: 2 });
    expect(() => parseSpec({ ...base, chunks: [{ id: "a", slots: "all" }] }, "s")).toThrow(/'slots' is "tool"/);
  });

  // HC check (2026-12-08): a chunk whose result lacks a field the fold reads failed silently into a result with no runs.
  it("fails by name, and writes no result, when its chunks do not fold", async () => {
    const log = join(s.dir("nofold"), "ran.log");
    const out = join(s.root, "nofold", "runs", "toy", "results", "A5", "r1", "p0.json");
    const lines: string[] = [];
    const folds = (rs: readonly unknown[]) => rs.map((x, i) => simOutOf(`c${i + 1}`, x));
    const r = await runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 10, 2, { combine: folds }), chunks: chunksFor(out), cwd: s.root, print: (l) => lines.push(l) });
    expect(r).toEqual({ code: 1, done: 2, of: 2 });
    expect(lines.at(-1)).toBe("job A5: the chunks do not fold: job chunk c1: its result has no 'rows', so it cannot be folded (the sim's whole runs write it: packages/sim/bin/sim-runs.ts)");
    expect(existsSync(out)).toBe(false);
    expect(readdirSync(chunksFor(out)).filter((f) => f.endsWith(".json")).sort()).toEqual(["c1.json", "c2.json"]);
  });

  // The referee of the stage texts (ask 1): a stage's job reads steps at one head (the join, the integration), and a part
  // no tool makes yet is refused by name in its bill and its result, so the stage's seats know what was not measured.
  it("of steps at one head records each step's end, the head, and the parts it refused", async () => {
    const out = join(s.root, "head", "runs", "toy", "results", "J1", "r1", "p0.json");
    const lines: string[] = [];
    const steps = [
      { id: "green", what: "a green step", cmd: [process.execPath, "-e", "console.log('ok')"], seconds: 1 },
      { id: "red", what: "a red step", cmd: [process.execPath, "-e", "console.log('FAIL the step'); process.exit(4)"], seconds: 1 },
    ];
    const lacks = [{ part: "a part no tool makes", tool: "a tool nobody built" }];
    const sp = parseSpec({ ...headJob({ what: "steps", steps, lacks }), workers: 1 }, "J1");
    const r = await runJob({ stage: "J1", game: "toy", round: 1, out, spec: sp, chunks: chunksFor(out), cwd: YARD, print: (l) => lines.push(l) });
    expect(r).toEqual({ code: 0, done: 4, of: 4 });
    expect(lines.find((l) => l.startsWith("  refused"))).toBe("  refused, not measured here: a part no tool makes: it lacks a tool nobody built");
    const res = JSON.parse(readFileSync(out, "utf8"));
    expect(res.job.lacks).toEqual(lacks);
    expect(res.measured.oneHead).toBe(true);
    expect(res.measured.head).toMatch(/^[0-9a-f]{40}$/);
    // The tree its steps read, and the result signed as written: an edit after does not verify.
    expect(res.measured.tree).toMatch(/^[0-9a-f]{40}$/);
    expect(unsigned(res, YARD)).toBeNull();
    expect(unsigned({ ...res, measured: { ...res.measured, green: true } }, YARD)).toMatch(/does not verify/);
    expect(res.measured.green).toBe(false);
    expect(res.measured.steps.map((x: { step: string; code: number }) => [x.step, x.code])).toEqual([["green", 0], ["red", 4]]);
    expect(res.measured.steps[1].failed).toEqual(["FAIL the step"]);
  });

  it("continues after a kill: the chunks done are kept, the chunk running is stopped and run again, nothing is left running", async () => {
    const dir = s.dir("kill");
    const log = join(dir, "ran.log");
    const specFile = join(dir, "spec.json");
    // The third chunk is slow, so it is still running when the job is killed and when the job starts again.
    const sp = spec(log, 600, 4);
    const slowCmd = sp.cmd!.map((a, i) => (i === sp.cmd!.length - 1 ? "8000" : a));
    writeFileSync(specFile, JSON.stringify({ ...sp, chunks: sp.chunks.map((c) => (c.id === "c3" ? { ...c, cmd: slowCmd } : c)) }));
    const out = join(dir, "runs", "toy", "results", "T5", "r1", "p0.json");
    const chunks = chunksFor(out);
    const args = [join(YARD, "harness", "bin", "yard.ts"), "job", "T5", "--game", "toy", "--round", "1", "--out", out, "--spec", specFile];
    const env = { ...process.env, YARD_LOCK_DIR: lock, YARD_LOCK_SLOTS: "2" };

    const first = spawn(process.execPath, args, { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] });
    let said = "";
    first.stdout.on("data", (d: Buffer) => void (said += d.toString()));
    s.track(first.pid!);
    // Kill it while its third chunk runs.
    await until(() => ran(log).length === 3, 30_000, "the third chunk to start");
    const third = Number(readFileSync(log, "utf8").trim().split("\n")[2]!.split(" ")[1]);
    s.track(third);
    first.kill("SIGKILL");
    await until(() => first.exitCode !== null || first.signalCode !== null, 5000, "the job to die");
    expect(said).toMatch(/^job T5, round 1: a made-up win rate/);
    expect(readdirSync(chunks).filter((f) => /^c\d\.json$/.test(f)).sort()).toEqual(["c1.json", "c2.json"]);
    expect(alive(third)).toBe(true); // the chunk runs on in its own group after its job died
    expect(existsSync(out)).toBe(false);

    const second = spawnSync(process.execPath, args, { cwd: dir, env, encoding: "utf8", timeout: 60_000 });
    expect(second.status).toBe(0);
    expect(second.stdout).toMatch(/stopped 1 process a killed start of this job left running/);
    expect(second.stdout).toMatch(/done 2 of 4 chunks at \d+ thread-seconds a chunk, measured; left 2/);
    expect(alive(third)).toBe(false);
    // c1 and c2 ran once; c3 was killed and ran again; c4 ran once.
    expect(ran(log)).toEqual(["c1", "c2", "c3", "c3", "c4"]);
    expect(JSON.parse(readFileSync(out, "utf8")).job.complete).toBe(true);
    expect(readdirSync(join(chunks, "started"))).toEqual([]);
    expect(existsSync(join(chunks, "job.lock"))).toBe(false);

    const third2 = spawnSync(process.execPath, args, { cwd: dir, env, encoding: "utf8" });
    expect(third2.stdout).toMatch(/done already/);
    expect(ran(log)).toHaveLength(5);
  });

  it("refuses to start under the disk floor, and writes the halt advance reads (DESIGN 2.8)", () => {
    const dir = s.dir("floor");
    const log = join(dir, "ran.log");
    const specFile = join(dir, "spec.json");
    writeFileSync(specFile, JSON.stringify(spec(log, 10, 2, { outputBytes: 1_000_000 })));
    const out = join(dir, "runs", "toy", "results", "A5", "r1", "p0.json");
    const env = { ...process.env, YARD_LOCK_DIR: lock, YARD_TEST_VOLUME_BYTES: String(5 * 1024 ** 3), YARD_TEST_VOLUME_ROOT: dir };
    const r = spawnSync(process.execPath, [join(YARD, "harness", "bin", "yard.ts"), "job", "A5", "--game", "toy", "--round", "1", "--out", out, "--spec", specFile], { cwd: dir, env, encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/a made-up volume of 5\.0 GiB has .* free: refused/);
    expect(ran(log)).toEqual([]);
    expect(parseResult(JSON.parse(readFileSync(out, "utf8"))).halt?.reason).toBe("disk-floor");
  });

  it("stops at its wall budget with the chunks done kept, and continues when started again", async () => {
    const dir = s.dir("budget");
    const log = join(dir, "ran.log");
    const out = join(dir, "results", "F3", "r1", "p0.json");
    const lines: string[] = [];
    const slow = spec(log, 4000, 2, { wallBudget: 1 });
    const r = await runJob({ stage: "F3", game: "toy", round: 1, out, spec: slow, chunks: chunksFor(out), cwd: dir, print: (l) => lines.push(l) });
    expect(r.code).toBe(3);
    expect(lines.join("\n")).toMatch(/ran past the wall budget .* 0 of 2 chunks done; start it again to continue/);
    expect(existsSync(out)).toBe(false);
    // The stop is recorded with the time the chunk ran, for the next start's price (estimate.ts `stoppedChunk`), and
    // the record goes when the chunk is done.
    const first = slow.chunks[0]!.id;
    const st = stoppedChunk(chunksFor(out), first);
    expect(st).not.toBeNull();
    expect(st!.ms).toBeGreaterThanOrEqual(900);
    const r2 = await runJob({ stage: "F3", game: "toy", round: 1, out, spec: spec(log, 20, 2), chunks: chunksFor(out), cwd: dir, print: () => {} });
    expect(r2.code).toBe(0);
    expect(stoppedChunk(chunksFor(out), first)).toBeNull();
  });

  it("halts when the harness's own processes hold the machine above its slots for the window (DESIGN 2.8), stopping its chunk", async () => {
    const dir = s.dir("slots");
    const log = join(dir, "ran.log");
    const out = join(dir, "results", "A5", "r1", "p0.json");
    const lines: string[] = [];
    const r = await runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 20_000, 2), chunks: chunksFor(out), cwd: dir, print: (l) => lines.push(l), overSlots: { windowMs: 400, sampleMs: 100, slots: 8, sample: () => 11 } });
    expect(r.code).toBe(1);
    const pid = Number(readFileSync(log, "utf8").trim().split(" ")[1]);
    await until(() => !alive(pid), 5000, "the chunk to be stopped");
    const halt = parseResult(JSON.parse(readFileSync(out, "utf8"))).halt;
    expect(halt?.reason).toBe("over-slots");
    expect(halt?.message).toMatch(/held 11\.0 cores against 8 slots/);
  });

  // Two games' gate jobs, 2026-12-14: every slot of the lock held by a busy worker read 8.1 cores against 8 slots, and
  // each job halted itself after 20 minutes of the work the lock had granted.
  it("does not halt for a full lock's own load, a little over its slots, and halts a whole core past the margin", async () => {
    const dir = s.dir("slots-full");
    const log = join(dir, "ran.log");
    const out = join(dir, "results", "A5", "r1", "p0.json");
    const full = await runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 900, 2), chunks: chunksFor(out), cwd: dir, print: () => {}, overSlots: { windowMs: 300, sampleMs: 100, slots: 8, sample: () => 8.1 } });
    expect(full.code).toBe(0);
    expect(parseResult(JSON.parse(readFileSync(out, "utf8"))).halt).toBeNull();
    const dir2 = s.dir("slots-past");
    const log2 = join(dir2, "ran.log");
    const out2 = join(dir2, "results", "A5", "r1", "p0.json");
    const past = await runJob({ stage: "A5", game: "toy", round: 1, out: out2, spec: spec(log2, 20_000, 2), chunks: chunksFor(out2), cwd: dir2, print: () => {}, overSlots: { windowMs: 300, sampleMs: 100, slots: 8, sample: () => 8 + OVER_SLOTS_MARGIN + 0.1 } });
    expect(past.code).toBe(1);
    const pid = Number(readFileSync(log2, "utf8").trim().split(" ")[1]);
    await until(() => !alive(pid), 5000, "the chunk to be stopped");
    expect(parseResult(JSON.parse(readFileSync(out2, "utf8"))).halt?.reason).toBe("over-slots");
  });

  it("refuses a second start while the first runs", async () => {
    const dir = s.dir("twice");
    const log = join(dir, "ran.log");
    const out = join(dir, "results", "A5", "r1", "p0.json");
    const a = runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 800, 1), chunks: chunksFor(out), cwd: dir, print: () => {} });
    await until(() => ran(log).length === 1, 10_000, "the first start's chunk");
    const lines: string[] = [];
    const b = await runJob({ stage: "A5", game: "toy", round: 1, out, spec: spec(log, 800, 1), chunks: chunksFor(out), cwd: dir, print: (l) => lines.push(l) });
    expect(b.code).toBe(1);
    expect(lines[0]).toMatch(/already running \(process \d+\)/);
    expect((await a).code).toBe(0);
  });

  it("prints the bill alone with --bill, and what is left on a restart", () => {
    const sp = spec("/dev/null", 1, 4);
    const lines = billLines("A5", 2, sp, [
      { id: "c1", ms: 2000, slots: 1, at: "", cmd: [], result: null },
      { id: "c2", ms: 4000, slots: 1, at: "", cmd: [], result: null },
    ]);
    expect(lines[3]).toBe("  done 2 of 4 chunks at 3 thread-seconds a chunk, measured; left 2: 0.00 thread-hours, about 0.00 h");
  });

  // The HF check, 2026-12-09: the job folded whatever chunk files lay in its folder, and signed the result. A red step's
  // chunk edited to exit 0, or every chunk written by hand, came out as a signed green result the one-head gate passed.
  it("continues only from chunks its runner wrote for the command it runs: one typed, edited or of another command runs again", async () => {
    const dir = s.dir("own-chunks");
    const log = join(dir, "ran.log");
    const out = join(dir, "runs", "toy", "results", "A5", "r1", "p0.json");
    const sp = spec(log, 1, 4);
    expect((await runJob({ stage: "A5", game: "toy", round: 1, out, spec: sp, chunks: chunksFor(out), cwd: dir, print: () => {} })).code).toBe(0);
    expect(ran(log)).toEqual(["c1", "c2", "c3", "c4"]);
    const chunks = chunksFor(out);
    const read = (id: string) => JSON.parse(readFileSync(join(chunks, `${id}.json`), "utf8")) as Record<string, unknown> & { result: { seeds: { won: boolean }[] } };
    // c1 edited after its runner wrote it; c2 typed by hand, unsigned; c3 signed, but of another command.
    const c1 = read("c1");
    writeFileSync(join(chunks, "c1.json"), JSON.stringify({ ...c1, result: { ...c1.result, seeds: c1.result.seeds.map((x) => ({ ...x, won: true })) } }));
    const { sig: _sig, ...c2 } = read("c2");
    writeFileSync(join(chunks, "c2.json"), JSON.stringify(c2));
    const other = spec(log, 1, 4, { cmd: [process.execPath, chunkScript, "{chunk}", "{from}", "{to}", "{out}", log, "2"] });
    rmSync(out);
    rmSync(join(chunks, "c3.json"));
    expect((await runJob({ stage: "A5", game: "toy", round: 1, out, spec: { ...other, chunks: other.chunks.filter((c) => c.id === "c3") }, chunks, cwd: dir, print: () => {} })).code).toBe(0);
    rmSync(out);
    const lines: string[] = [];
    expect((await runJob({ stage: "A5", game: "toy", round: 1, out, spec: sp, chunks, cwd: dir, print: (l) => lines.push(l) })).code).toBe(0);
    expect(lines).toContain("  not counted, run again: 3 chunk files on disk this job's runner did not write for its command as it stands (c1, c2, c3)");
    expect(ran(log).slice(4).sort()).toEqual(["c1", "c2", "c3", "c3"]);
    expect(read("c1").result.seeds.filter((x) => x.won).length).toBe(4);
  });
});
