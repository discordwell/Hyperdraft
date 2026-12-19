// A job's estimate, where it runs and its wall budget (harness unit HY, gaps 1b and 1c). On 2026-12-14 the block world's
// gate said "3.5 thread-hours, about 0.9 h of wall time" from one flat figure a chunk, where its first chunk alone ran
// 85 minutes; and three jobs sent at once to the second machine, which plays a census chunk about four times slower a
// worker, ran slower than one here, for the machines file gave no speed and nothing counted the jobs there. On plants:
// a lab tool's timing file, an earlier job's chunk file, a machines file outside the repository, and jobs running at a
// machine held by live processes.

import { spawn } from "node:child_process";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { billLines, jobPlace, parseSpec } from "../../cmd/job.ts";
import { benchSeconds, machineLines, measureSpeeds } from "../../cmd/machines.ts";
import { BUDGET_FLOOR_S, BUDGET_MARGIN, STOPPED_GROWTH, placeJob, stoppedChunk, stoppedFile } from "../../jobs/estimate.ts";
import { holdPlace, runningAt } from "../../run/jobs-at.ts";
import { machinesOf } from "../../run/machines.ts";
import { scratch, until } from "./scratch.ts";

const s = scratch("estimate");
const saved = { ...process.env };
afterAll(() => {
  process.env = { ...saved };
  s.cleanup();
});

const GAME = "stub";
const runs = s.dir("runs");
const repo = s.dir("repo");
const machines = join(s.root, "machines.json");

/** A tool's timing file as the lab writes it when it ends done (sim progress.ts `Timing`). */
function plantTiming(base: string, t: { readonly mean: number; readonly total: number; readonly machine?: string }): void {
  s.write(
    `runs/${GAME}/lab/${base}.timing.json`,
    JSON.stringify({ version: 1, tool: `discover:${base}`, game: GAME, at: "2026-12-14T09:00:00.000Z", machine: t.machine ?? "here", workers: 3, wallSeconds: (t.mean * t.total) / 3, chunks: { total: t.total, played: t.total, partial: 0, cached: 0 }, threadSeconds: t.mean * t.total, perChunk: { mean: t.mean, q1: t.mean, median: t.mean, q3: t.mean, max: t.mean } }),
  );
}

const spec = (chunks: readonly Record<string, unknown>[], workers = 2) => parseSpec({ what: "a gate's measures", fixed: chunks.length, of: "measures", arms: 1, chunks, chunkThreadSeconds: 1800, workers, wallBudget: 6 * 3600 }, "test");
const tool = (id: string) => ({ id, cmd: ["node", "x"], slots: "tool", measure: true, lab: id });
const out = join(runs, GAME, "jobs", "T5", "r2", "gate", "abc.json");
const chunks = join(runs, GAME, "jobs", "T5", "r2", "gate", "abc");

/** Machines file outside the repository, as the session writes it; `box` with no host but a placeholder alias. */
function plantMachines(o: { readonly here?: number; readonly box?: number; readonly jobs?: number; readonly workers?: number }): void {
  const speed = (seconds: number) => ({ seconds, measured: "2026-12-14T08:00:00.000Z", by: "a plant" });
  writeFileSync(machines, JSON.stringify({ measures: "box", ...(o.here === undefined ? {} : { here: { speed: speed(o.here) } }), machines: [{ name: "box", ssh: "the-box-alias", root: "/opt/yard-build", workers: o.workers ?? 3, priority: ["nice", "-n", "19"], ...(o.jobs === undefined ? {} : { jobs: o.jobs }), ...(o.box === undefined ? {} : { speed: speed(o.box) }) }] }));
}

beforeEach(() => {
  process.env["YARD_MACHINES"] = machines;
  writeFileSync(machines, "{}");
});

describe("a job's estimate", () => {
  it("prices a tool with a known last run from it, says its source, and takes the wall budget from it", () => {
    plantTiming("census", { mean: 10, total: 300 });
    const sp = spec([tool("census"), tool("growth")]);
    const { place } = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 });
    const census = place.chunks.find((c) => c.id === "census")!;
    expect(census.from).toBe("timing");
    expect(census.threadSeconds).toBe(3000);
    expect(census.source).toContain("the census of 2026-12-14 (here, 3 workers): 300 chunks, 300 played whole, 10 s a chunk (mean)");
    // No earlier run of growth: the flat figure, said so.
    const growth = place.chunks.find((c) => c.id === "growth")!;
    expect([growth.from, growth.threadSeconds]).toEqual(["flat", 1800]);
    expect(growth.source).toContain("no earlier run");
    // Here, on 2 workers: (3000 + 1800) / 2 s; the budget twice that.
    expect(place.at.name).toBe("here");
    expect(place.at.wallSeconds).toBe(2400);
    expect(place.wallBudget).toBe(BUDGET_MARGIN * 2400);
    const bill = billLines("T5", 2, { ...sp, wallBudget: place.wallBudget }, [], place).join("\n");
    expect(bill).toContain("census: 0.8 thread-hours, from the census of 2026-12-14");
    expect(bill).toContain("wall budget 1.3 h a start (2 times the estimate here");
    expect(bill).not.toContain("1800 thread-seconds a chunk");
  });

  it("prices any other chunk by its own run in an earlier job of the game, and a time made on a slower machine at this one's speed", () => {
    s.write(`runs/${GAME}/jobs/T5/r1/p0/fork-a.json`, JSON.stringify({ id: "fork-a", ms: 60_000, slots: 2, at: "2026-12-13T10:00:00.000Z", cmd: ["x"], result: {} }));
    plantTiming("boss", { mean: 40, total: 10, machine: "box" });
    plantMachines({ here: 10, box: 40 });
    const sp = spec([{ id: "fork-a", cmd: ["node", "fork"], measure: true }, tool("boss")]);
    const { place } = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 });
    const fork = place.chunks.find((c) => c.id === "fork-a")!;
    expect([fork.from, fork.threadSeconds]).toEqual(["chunk", 120]);
    expect(fork.source).toContain("from its own run of 2026-12-13 (60 s on 2 workers, here)");
    // 10 chunks of 40 s on the box, which runs at a quarter of this machine's speed a worker: 100 thread-seconds here.
    const boss = place.chunks.find((c) => c.id === "boss")!;
    expect(boss.threadSeconds).toBe(100);
    expect(boss.source).toContain("made this machine's by box's speed (0.25 of this one's a worker)");
  });

  it("is the spec's own with no earlier run, and keeps the spec's wall budget", () => {
    const sp = spec([tool("pool-seen")]);
    const { place } = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 });
    expect(place.chunks.map((c) => c.from)).toEqual(["flat"]);
    expect(place.wallBudget).toBe(6 * 3600);
    expect(place.lines.join("\n")).toContain("the job's own: no chunk has an earlier run");
  });

  // 2026-12-19, the first game's A4, after its boss measure had finished once in 2,203 s on 4 workers: the next job
  // priced it at 0.4 thread-hours from the tool's timing, which counts the pool's chunks and not the whole runs played
  // before them, and gave the start a budget the measure could not fit.
  it("prices a tool's chunk at its own last whole run in a job when that is more than the tool's timing counts", () => {
    plantTiming("boss", { mean: 136, total: 10 });
    const sp = spec([tool("boss")], 4);
    const before = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.chunks[0]!;
    expect([before.from, before.threadSeconds]).toEqual(["timing", 1360]);
    const earlier = `runs/${GAME}/jobs/T5/r1/gate/old/boss.json`;
    s.write(earlier, JSON.stringify({ id: "boss", ms: 2_203_000, slots: 4, at: "2026-12-19T16:04:07.000Z", cmd: ["x"], result: {} }));
    try {
      const boss = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.chunks[0]!;
      expect([boss.from, boss.threadSeconds]).toEqual(["chunk", 8812]);
      expect(boss.source).toContain("from its own run in a job of 2026-12-19 (2203 s on 4 workers, here)");
      expect(boss.source).toContain("more than its tool's timing counts");
      // A whole run shorter than the timing's count leaves the timing's price.
      plantTiming("boss", { mean: 3000, total: 4 });
      expect(jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.chunks[0]!.from).toBe("timing");
    } finally {
      rmSync(join(s.root, earlier), { force: true });
    }
  });

  // 2026-12-19, the first game's A4: its boss measure was priced at 12 thread-seconds from the timing of the game of
  // one boss (a timing that leaves out the whole runs the tool plays before its pool), so each start gave the job the
  // budget's floor, stopped the chunk there, and the next start gave it the same floor again: three starts, none done.
  it("prices a chunk its last start stopped at the wall budget from the time it ran, so the next start's budget grows", () => {
    plantTiming("boss", { mean: 3, total: 4 });
    const sp = spec([tool("boss")], 4);
    const before = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place;
    expect([before.chunks[0]!.from, before.chunks[0]!.threadSeconds, before.wallBudget]).toEqual(["timing", 12, BUDGET_FLOOR_S]);
    const stopped = `runs/${GAME}/jobs/T5/r2/gate/abc/boss.stopped.json`;
    s.write(stopped, JSON.stringify({ id: "boss", ms: 1_800_000, slots: 4, at: "2026-12-19T14:55:34.000Z" }));
    try {
      const { place } = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 });
      const boss = place.chunks[0]!;
      expect([boss.from, boss.threadSeconds]).toEqual(["stopped", STOPPED_GROWTH * 1800 * 4]);
      expect(boss.source).toContain("its last start ran 1800 s on 4 workers and was stopped at the wall budget");
      // On 4 workers: twice the 1800 s it ran, and the budget twice that again, so the start has four times the room.
      expect(place.at.wallSeconds).toBe(STOPPED_GROWTH * 1800);
      expect(place.wallBudget).toBe(BUDGET_MARGIN * STOPPED_GROWTH * 1800);
      // A stop shorter than what the chunk is priced at already changes nothing.
      plantTiming("boss", { mean: 3000, total: 4 });
      s.write(stopped, JSON.stringify({ id: "boss", ms: 60_000, slots: 4, at: "2026-12-19T14:55:34.000Z" }));
      const kept = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.chunks[0]!;
      expect([kept.from, kept.threadSeconds]).toEqual(["timing", 12_000]);
      // A record that is not this chunk's, or does not read, is no record.
      s.write(stopped, JSON.stringify({ id: "census", ms: 9_000_000, slots: 4, at: "2026-12-19T14:55:34.000Z" }));
      expect(stoppedChunk(chunks, "boss")).toBeNull();
      s.write(stopped, "{");
      expect(stoppedChunk(chunks, "boss")).toBeNull();
    } finally {
      rmSync(stoppedFile(chunks, "boss"), { force: true });
    }
  });
});

describe("where a job runs", () => {
  it("says which machine would finish first and runs there, and runs here when that machine runs its most jobs at once", async () => {
    plantTiming("census", { mean: 10, total: 3000 });
    // The box at this machine's speed with 6 workers, here with 8 slots and three jobs running: the box finishes first.
    plantMachines({ here: 10, box: 10, jobs: 1, workers: 6 });
    // A live process whose command names a job's result file stands in for each job (run/jobs-at.ts reads both).
    const live = (place: string, name: string) => {
      const file = join(s.root, `${place}-${name}.json`);
      const child = s.start(process.execPath, ["-e", "setInterval(() => {}, 1000)", file]);
      s.write(`jobs-at/${place}/${child.pid}.json`, JSON.stringify({ pid: child.pid, game: "other", stage: "T5", out: file, started: "2026-12-14T09:00:00.000Z" }));
      return child;
    };
    const others = ["a", "b", "c"].map((x) => live("here", x));
    await until(() => runningAt(repo, "here").length === 3);
    const sp = spec([tool("census")], 4);
    const free = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place;
    expect(free.options.map((o) => [o.name, o.workers, o.running])).toEqual([["here", 2, 3], ["box", 4, 0]]);
    expect(free.at.name).toBe("box");
    expect(free.lines.join("\n")).toMatch(/where: here about 4\.2 h .*; box about 2\.1 h .*: box would finish first/);
    // A job already runs on the box, which takes one at once: still the first to finish on its share (3 workers), it is
    // full, and the next job runs here, saying why.
    const there = live("box", "d");
    await until(() => runningAt(repo, "box").length === 1);
    const full = jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place;
    expect(full.at.name).toBe("here");
    expect(full.lines.join("\n")).toContain("box would finish first, but runs 1 of its 1 jobs at once already, so the job runs here");
    expect(full.wallBudget).toBe(BUDGET_MARGIN * full.options[0]!.wallSeconds);
    // Its job gone, the box is free again.
    there.kill();
    await until(() => runningAt(repo, "box").length === 0);
    expect(jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.at.name).toBe("box");
    for (const c of others) c.kill();
    await until(() => runningAt(repo, "here").length === 0);
  });

  it("prices a slower machine's estimate and wall budget longer by its speed", () => {
    const sp = spec([{ id: "census", cmd: ["x"], slots: "tool", measure: true, lab: "census" }], 4);
    const est = [{ id: "census", measure: true, threadSeconds: 10_000, from: "timing" as const, source: "a plant" }];
    const box = (seconds: number) => ({ name: "box", ssh: "the-box-alias", root: "/opt/x", workers: 4, priority: ["nice"], path: null, jobs: null, speed: { seconds, measured: "", by: "" } });
    const here = { jobs: null, speed: { seconds: 10, measured: "", by: "" } };
    // Three jobs here share its 8 slots: 2 workers for this one. The box gives 4.
    const running = (p: string) => (p === "here" ? 3 : 0);
    const even = placeJob(sp, est, here, [box(10)], 8, running);
    const slow = placeJob(sp, est, here, [box(10 / 0.75)], 8, running);
    expect([even.at.name, slow.at.name]).toEqual(["box", "box"]);
    expect(even.at.wallSeconds).toBe(2500);
    expect(slow.at.wallSeconds).toBeCloseTo(2500 / 0.75, 6);
    expect(slow.wallBudget / even.wallBudget).toBeCloseTo(1 / 0.75, 6);
    expect(even.wallBudget).toBe(BUDGET_MARGIN * 2500);
    // A machine with no speed is priced as this one, and said so.
    const unmeasured = placeJob(sp, est, { jobs: null, speed: null }, [box(40)], 8, running);
    expect(unmeasured.options[1]!.factor).toBe(1);
    expect(unmeasured.lines.join("\n")).toContain("its speed not measured: taken as this machine's");
    expect(BUDGET_FLOOR_S).toBe(1800);
  });

  // The fifth game's T5 gate, 2026-12-16: the measures were placed here ("here about 1.9 h; box about 3.0 h: here would
  // finish first") by a speed measured on a free machine, while the bench read this machine 11 times slower than free
  // for a load from outside. One chunk ran 2.8 h and the start was stopped at its wall budget of 3.8 h.
  it("prices here by what the machine plays now, so a machine slowed from outside sends its measures away", () => {
    const sp = spec([{ id: "census", cmd: ["x"], slots: "tool", measure: true, lab: "census" }, { id: "art", cmd: ["x"] }], 4);
    const est = [
      { id: "census", measure: true, threadSeconds: 30_000, from: "timing" as const, source: "a plant" },
      { id: "art", measure: false, threadSeconds: 400, from: "chunk" as const, source: "a plant" },
    ];
    // The box plays at half this machine's free speed a worker, on 3 workers.
    const box = { name: "box", ssh: "the-box-alias", root: "/opt/x", workers: 3, priority: ["nice"], path: null, jobs: null, speed: { seconds: 20, measured: "", by: "" } };
    const here = { jobs: null, speed: { seconds: 10, measured: "", by: "" } };
    const free = placeJob(sp, est, here, [box], 8, () => 0);
    expect(free.at.name).toBe("here");
    expect(free.at.wallSeconds).toBe(7600);
    expect(free.lines.join("\n")).not.toContain("times slower");
    const slowed = placeJob(sp, est, here, [box], 8, () => 0, 9);
    expect(slowed.options[0]!.wallSeconds).toBe(9 * 7600);
    expect(slowed.at.name).toBe("box");
    // The chunk that may not leave this machine is played here at this machine's present speed.
    expect(slowed.at.wallSeconds).toBe(30_000 / (0.5 * 3) + (9 * 400) / 4);
    expect(slowed.wallBudget).toBe(BUDGET_MARGIN * slowed.at.wallSeconds);
    expect(slowed.lines.join("\n")).toMatch(/where: here about 19\.0 h \(4 workers, 9\.0 times slower than free now by the bench; .*: box would finish first/);
    expect(jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8, hereSlow: 9 }).place.options[0]!.wallSeconds).toBe(9 * jobPlace({ repo, game: GAME, out, chunks, spec: sp, done: [], hereSlots: 8 }).place.options[0]!.wallSeconds);
  });
});

describe("a machine's speed", () => {
  it("is read from the sim's step bench, written into the machines file for each place measured, and read back as a speed a worker", () => {
    expect(benchSeconds("22772 actions over 1500 encounters\nstep:            8.54 µs per action\nchoose and step: 12.85 µs per action\n")).toBe(12.85);
    expect(benchSeconds("nothing")).toBeNull();
    plantMachines({});
    const { lines } = measureSpeeds(repo, ["here", "box"], (p) => (p === "here" ? 9.6 : p === "box" ? 38.4 : "unreached"), "2026-12-14T10:00:00.000Z");
    expect(lines[0]).toBe("here: 9.60 s a million actions on one worker");
    const m = machinesOf(repo);
    expect(m.here.speed?.seconds).toBe(9.6);
    expect(m.away[0]!.speed?.seconds).toBe(38.4);
    // Every other line of the file is kept.
    expect(JSON.parse(readFileSync(machines, "utf8")).machines[0]).toMatchObject({ name: "box", ssh: "the-box-alias", workers: 3 });
    expect(machineLines(repo).join("\n")).toContain("box: 3 workers; 38.40 s a million actions (measured 2026-12-14T10:00), 0.25 of this machine's speed a worker");
    // A machine that could not be measured keeps what it had.
    measureSpeeds(repo, ["box"], () => "unreached", "2026-12-14T11:00:00.000Z");
    expect(machinesOf(repo).away[0]!.speed?.seconds).toBe(38.4);
  });

  it("refuses a speed or a bound on jobs that does not read, and runs the measures here", () => {
    writeFileSync(machines, JSON.stringify({ measures: "box", machines: [{ name: "box", ssh: "a", root: "/opt/x", workers: 2, priority: ["nice"], jobs: 0 }] }));
    expect(machinesOf(repo).refused[0]).toMatch(/'jobs' is the most measuring jobs it runs at once/);
    writeFileSync(machines, JSON.stringify({ measures: "box", machines: [{ name: "box", ssh: "a", root: "/opt/x", workers: 2, priority: ["nice"], speed: { seconds: "fast" } }] }));
    expect(machinesOf(repo).refused[0]).toMatch(/'speed\.seconds' is the seconds one worker took/);
    expect(machinesOf(repo).away).toEqual([]);
  });
});

it("counts a job at its place while its process lives, and forgets it once gone; a job records itself for its life", async () => {
  const release = holdPlace(repo, "here", { game: GAME, stage: "A5", out: join(s.root, "mine.json") });
  // This test's own process does not name that result file in its command, so it reads as gone and is cleared.
  expect(runningAt(repo, "here")).toEqual([]);
  release();
  const file = join(s.root, "alive-out.json");
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)", file], { stdio: "ignore" });
  s.track(child.pid!);
  s.write(`jobs-at/box/${child.pid}.json`, JSON.stringify({ pid: child.pid, game: GAME, stage: "A5", out: file, started: "x" }));
  await until(() => runningAt(repo, "box").length === 1);
  child.kill();
  await until(() => runningAt(repo, "box").length === 0);
});
