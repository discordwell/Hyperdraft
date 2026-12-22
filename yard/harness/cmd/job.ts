// `pnpm yard job <stage>`: a measuring stage's job (DESIGN 2.1 "Jobs", 2.5, 2.8, 3.6). It has no agent. It prints its
// bill before it runs, runs under a wall budget, writes its seeds in chunks with one result file a chunk, and continues
// from what is there when started again. Each chunk runs under the machine's worker lock (packages/lock), so a job
// waits for its slots whoever else holds them.
//
//   pnpm yard job <stage> --game <id> --round <n> --out <file> [--spec <file.json>] [--chunks <folder>] [--bill]
//
// The job's definition: `--spec <file.json>`, or the stage's file found by name, `harness/jobs/<stage>.job.ts`, whose
// `job(ctx)` returns a JobSpec (written by the unit that owns the measurement). A chunk runs its `cmd` with {from},
// {to}, {chunk}, {workers} and {out} filled in; it writes JSON to {out}, or prints it. A part of the measurement no
// tool makes yet is named in the spec's `lacks`: the bill and the result say it was refused, and the rest runs.
//
// What it writes:
//   <chunks>/<chunk>.json   one a chunk, renamed into place when the chunk is done; a chunk killed half way leaves none
//   <chunks>/started/       the process id of the chunk running now (harness/run/reap.ts): a killed job's chunk is
//                           stopped when the job starts again
//   <chunks>/job.lock       the running job's process id: a second start waits for nothing and refuses
//   --out                   the stage's result file, written once every chunk is done. A refusal for the disk floor, or
//                           the harness over its slots for 20 minutes, is written there as a halt (2.8), which `advance`
//                           reads. Signed with this machine's key (harness/readers/sign.ts), its game and stage inside
//                           what is signed: a gate that reads the signature counts no result typed, edited or copied
//                           in from another machine (the HE check, 2026-12-09: the one-head result was unsigned).
// A chunk's file is signed the same way, with the command its chunk runs (before {from} and the rest are filled): the
// job continues only from chunks its runner wrote for the job as it stands. A chunk file typed or edited by hand, one a
// stand-in command wrote, and one of a job whose command has changed since run again (the HF check, 2026-12-09: a red
// step's chunk edited to exit 0, or every chunk written by hand, was folded into a signed result the one-head gate
// passed).
// <chunks> defaults to runs/<game>/jobs/<stage>/r<n>/p<part>/ beside runs/<game>/results/, so the disk plan prunes
// it to the last two rounds (`yard reap output`).
//
// Exit: 0 done; 1 a chunk failed, its result does not fold, the job is already running, or a halt; 2 a usage error; 3 past its wall budget
// (run it again to continue).

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { setPriority } from "node:os";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { COVER_ENV, KIND_ENV, capacity, withSlots } from "../../packages/lock/src/index.ts";
import { LIMITS } from "../targets.ts";
import { MB, fits, volumeAt } from "../run/disk.ts";
import { lockText, topOf, tryLock, unlock } from "../run/lanes.ts";
import { loadSplit, reapStage, runTracked } from "../run/reap.ts";
import { keyFile, signerAt } from "../readers/sign.ts";
import { type Progress, chunksOfOut, jobProgressOf, progressOf, writeProgress } from "../run/progress.ts";
import { type Machine, machinesOf } from "../run/machines.ts";
import { type JobPlace, estimateChunks, placeJob, speedFactor, stoppedFile } from "../jobs/estimate.ts";
import { holdPlace, runningAt } from "../run/jobs-at.ts";

export const about = "<stage> --game <id> --round <n> --out <file>: a measuring stage's job, its bill, its chunks, continued after a kill";

const YARD = resolve(fileURLToPath(new URL("..", import.meta.url)), "..");

// ---- the definition --------------------------------------------------------------------------------------------------

export type JobChunk = {
  /** A name for the chunk's file: letters, digits and dashes. */
  readonly id: string;
  /** The seeds it covers, from and to (to excluded), when it runs seeds. */
  readonly from?: number;
  readonly to?: number;
  /** Its command, with {from} {to} {chunk} {workers} {out} filled in. Default: the job's `cmd`. */
  readonly cmd?: readonly string[];
  /**
   * `tool`: its command's own pools take their slots from the machine's worker lock (a discover or sim measuring tool),
   * so the job holds none for it and does not cover it: each pool leases as a measure and gives a thread back at its
   * next job's end when a stage's end waits (harness unit HX, gap 1). Absent: the job holds `workers` slots while the
   * chunk runs and covers what it starts (a command that does not ask the lock itself, or asks it twice).
   */
  readonly slots?: "tool";
  /**
   * `true`: the chunk plays games and reads no picture, so it may run on the machine the machines file names for
   * measures (run/machines.ts; harness unit HX, gap 2), at the lane's head commit, and come back the same.
   */
  readonly measure?: true;
  /**
   * The base name of the result a lab tool's chunk writes in the game's lab folder (`growth` for `lab/growth.json`), so
   * the job is priced by that tool's last finished run there (harness/jobs/estimate.ts; harness unit HY, gap 1b).
   */
  readonly lab?: string;
};

/**
 * What a job measures (3.6): seeds drawn, a sample with the interval expected at that count; or a fixed set of things
 * measured whole (a style's pictures), which is no sample and claims no seeds and no interval.
 */
export type JobSample = { readonly seeds: number; readonly interval: string } | { readonly fixed: number; readonly of: string };

export type JobSpec = JobSample & {
  /** One line: what is measured. */
  readonly what: string;
  /** The bill's declared parts (3.6): arms, and the sample. */
  readonly arms: number;
  readonly chunks: readonly JobChunk[];
  /** The command every chunk runs unless it names its own. */
  readonly cmd?: readonly string[];
  /** Thread-seconds a chunk costs, as estimated before any chunk ran. */
  readonly chunkThreadSeconds: number;
  /** Worker slots a chunk holds; a chunk is told how many it got in {workers}. */
  readonly workers: number;
  /** The wall budget of one start of the job, in seconds. */
  readonly wallBudget: number;
  /** Bytes the chunks write in all, for the disk floor. Default 50 MB. */
  readonly outputBytes?: number;
  /** Where chunks run, from yard/ (default: the folder the job was started in). */
  readonly cwd?: string;
  /** Folds the chunks' results into the stage's result (a job file in TypeScript only). */
  readonly combine?: (results: readonly unknown[]) => unknown;
  /**
   * The parts of the stage's measurement no tool can make yet, each with the tool it lacks. The job runs every other
   * part; these it refuses by name, in its bill before it runs and in its result, so the stage's seats know what was
   * not measured and the run is not held for a tool nobody has built.
   */
  readonly lacks?: readonly Lack[];
};

/** A part of a stage's measurement that no tool makes yet, and the tool it lacks. */
export type Lack = { readonly part: string; readonly tool: string };

export type JobCtx = {
  readonly game: string;
  readonly stage: string;
  readonly round: number;
  readonly yard: string;
  /** The runs folder the result is written into (`<runs>/<game>/results/...`), when --out is there; a job that runs
   * checks writes their verdicts beside the run's own. */
  readonly runs?: string;
};

const ID = /^[A-Za-z0-9][A-Za-z0-9-]{0,63}$/;

/** A spec read at the boundary: every field checked, so the runner trusts it after. */
export function parseSpec(raw: unknown, where: string): JobSpec {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const fail = (why: string): never => {
    throw new Error(`${where}: ${why}`);
  };
  const num = (k: string, min: number): number => (typeof o[k] === "number" && Number.isFinite(o[k]) && (o[k] as number) >= min ? (o[k] as number) : fail(`'${k}' must be a number of at least ${min}`));
  const argv = (v: unknown, k: string): readonly string[] => (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === "string") ? (v as string[]) : fail(`'${k}' must be a command: a list of strings`));
  if (typeof o["what"] !== "string" || o["what"] === "") fail("'what' says what is measured");
  if (o["fixed"] !== undefined && (o["seeds"] !== undefined || o["interval"] !== undefined)) fail("a job measures seeds (with an interval) or a fixed set ('fixed', with 'of'), not both");
  const sample: JobSample =
    o["fixed"] !== undefined
      ? { fixed: num("fixed", 1), of: typeof o["of"] === "string" && o["of"] !== "" ? o["of"] : fail("'of' says what the fixed set is: \"pictures of the kept style\"") }
      : { seeds: num("seeds", 1), interval: typeof o["interval"] === "string" ? o["interval"] : fail("'interval' says the interval expected at the seed count (a fixed set says 'fixed' and 'of' instead)") };
  if (!Array.isArray(o["chunks"]) || o["chunks"].length === 0) fail("'chunks' lists at least one chunk");
  const cmd = o["cmd"] === undefined ? undefined : argv(o["cmd"], "cmd");
  const seen = new Set<string>();
  const chunks = (o["chunks"] as unknown[]).map((c, i): JobChunk => {
    const x = (typeof c === "object" && c !== null ? c : {}) as Record<string, unknown>;
    const id = typeof x["id"] === "string" && ID.test(x["id"]) ? x["id"] : fail(`chunk ${i + 1}: 'id' is letters, digits and dashes`);
    if (seen.has(id)) fail(`chunk '${id}' is listed twice`);
    seen.add(id);
    const own = x["cmd"] === undefined ? undefined : argv(x["cmd"], `chunk ${id}'s cmd`);
    if (own === undefined && cmd === undefined) fail(`chunk '${id}' has no command and the job names none`);
    if (x["slots"] !== undefined && x["slots"] !== "tool") fail(`chunk '${id}': 'slots' is "tool" (its command's pools take their own slots) or absent`);
    if (x["measure"] !== undefined && x["measure"] !== true) fail(`chunk '${id}': 'measure' is true (it plays games and reads no picture) or absent`);
    if (x["lab"] !== undefined && (typeof x["lab"] !== "string" || !/^[a-z0-9][a-z0-9-]*$/.test(x["lab"]))) fail(`chunk '${id}': 'lab' is the base name of its result in the game's lab folder (growth for lab/growth.json)`);
    return { id, ...(typeof x["from"] === "number" ? { from: x["from"] } : {}), ...(typeof x["to"] === "number" ? { to: x["to"] } : {}), ...(own ? { cmd: own } : {}), ...(x["slots"] === "tool" ? { slots: "tool" as const } : {}), ...(x["measure"] === true ? { measure: true as const } : {}), ...(typeof x["lab"] === "string" ? { lab: x["lab"] } : {}) };
  });
  const workers = num("workers", 1);
  if (!Number.isInteger(workers)) fail("'workers' is a whole number");
  return {
    what: o["what"] as string,
    arms: num("arms", 1),
    ...sample,
    chunks,
    ...(cmd ? { cmd } : {}),
    chunkThreadSeconds: num("chunkThreadSeconds", 0),
    workers,
    wallBudget: num("wallBudget", 1),
    ...(o["outputBytes"] === undefined ? {} : { outputBytes: num("outputBytes", 0) }),
    ...(typeof o["cwd"] === "string" ? { cwd: o["cwd"] } : {}),
    ...(typeof o["combine"] === "function" ? { combine: o["combine"] as (results: readonly unknown[]) => unknown } : {}),
    ...(o["lacks"] === undefined ? {} : { lacks: lacksOf(o["lacks"], fail) }),
  };
}

function lacksOf(v: unknown, fail: (why: string) => never): readonly Lack[] {
  if (!Array.isArray(v)) return fail("'lacks' lists the parts no tool makes yet, each { part, tool }");
  return v.map((x, i) => {
    const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
    const text = (k: string) => (typeof o[k] === "string" && (o[k] as string).trim() !== "" ? (o[k] as string) : fail(`lacks ${i + 1}: '${k}' says ${k === "part" ? "what is not measured" : "the tool it needs"}`));
    return { part: text("part"), tool: text("tool") };
  });
}

/** The stage's job: --spec, else `harness/jobs/<stage>.job.ts`. Null when neither exists. */
export async function loadSpec(ctx: JobCtx, specPath: string | null, harness = join(YARD, "harness")): Promise<JobSpec | null> {
  if (specPath !== null) return parseSpec(JSON.parse(readFileSync(specPath, "utf8")), basename(specPath));
  const file = join(harness, "jobs", `${ctx.stage.replace(":", "-")}.job.ts`);
  if (!existsSync(file)) return null;
  const mod = (await import(pathToFileURL(file).href)) as { job?: (c: JobCtx) => unknown };
  if (typeof mod.job !== "function") throw new Error(`harness/jobs/${basename(file)} exports no job(ctx)`);
  return parseSpec(await mod.job(ctx), basename(file));
}

// ---- the bill ----------------------------------------------------------------------------------------------------------

export type ChunkFile = {
  readonly id: string;
  readonly from?: number;
  readonly to?: number;
  readonly ms: number;
  readonly slots: number;
  readonly at: string;
  /** The command the chunk ran, as its job defines it ({from} and the rest not filled). */
  readonly cmd: readonly string[];
  /** The machine it ran on, when not this one (run/machines.ts): the next job's estimate scales its time by that machine's speed. */
  readonly machine?: string;
  readonly result: unknown;
};

const hours = (s: number): string => `${(s / 3600).toFixed(s < 360 ? 2 : 1)}`;

/**
 * The bill (3.6), printed before the job runs: declared parts, the estimate, and on a restart what is done and left.
 * With `place` (harness/jobs/estimate.ts), the estimate is each chunk's from its last finished run, with where the job
 * runs and its wall budget; without, the spec's flat figure.
 */
export function billLines(stage: string, round: number, spec: JobSpec, done: readonly ChunkFile[], place: JobPlace | null = null): string[] {
  const n = spec.chunks.length;
  const est = spec.chunkThreadSeconds * n;
  const lines = [
    `job ${stage}, round ${round}: ${spec.what}`,
    `  the bill: ${spec.arms} arm${spec.arms === 1 ? "" : "s"} x ${"fixed" in spec ? `${spec.fixed} ${spec.of}, a fixed set measured whole: no sample, no interval` : `${spec.seeds} seeds, expected interval ${spec.interval}`}; ${n} chunk${n === 1 ? "" : "s"} on ${spec.workers} worker${spec.workers === 1 ? "" : "s"} each`,
    ...(place === null ? [`  estimate: ${hours(est)} thread-hours (${Math.round(spec.chunkThreadSeconds)} thread-seconds a chunk), about ${hours(est / spec.workers)} h of wall time; wall budget ${hours(spec.wallBudget)} h a start`] : place.lines),
    ...(spec.lacks ?? []).map((l) => `  refused, not measured here: ${l.part}: it lacks ${l.tool}`),
  ];
  if (done.length > 0) {
    const measured = done.reduce((a, c) => a + (c.ms / 1000) * c.slots, 0) / done.length;
    const left = n - done.length;
    lines.push(`  done ${done.length} of ${n} chunks at ${Math.round(measured)} thread-seconds a chunk, measured; left ${left}: ${hours(measured * left)} thread-hours, about ${hours((measured * left) / spec.workers)} h`);
  }
  return lines;
}

// ---- the run -----------------------------------------------------------------------------------------------------------

export type JobOptions = {
  readonly stage: string;
  readonly game: string;
  readonly round: number;
  readonly out: string;
  readonly spec: JobSpec;
  readonly chunks: string;
  /** Where chunks run when the spec names no `cwd`. */
  readonly cwd: string;
  /** The harness's own folders, for the over-slots watch (the lanes). */
  readonly roots?: readonly string[];
  readonly print?: (line: string) => void;
  /** For a test: the watch of the harness's own load (DESIGN 2.8). */
  readonly overSlots?: { readonly windowMs: number; readonly sampleMs: number; readonly slots: number; readonly sample?: () => number };
  /** The key the result is signed with: this machine's (sign.ts `keyFile` of the folder the job runs in) by default. */
  readonly key?: string;
  /** Where a chunk marked `measure` runs: on the machine the machines file names, at this commit (main reads it). */
  readonly away?: Away | null;
  /** The estimate, where the job runs and its wall budget (harness/jobs/estimate.ts), printed in the bill. */
  readonly place?: JobPlace | null;
};

/** A job's measures on another machine: the machine, the lane's commit they run at, and the runs folder they map. */
export type Away = { readonly machine: Machine; readonly sha: string; readonly runs: string };

export type JobOut = { readonly code: 0 | 1 | 3; readonly done: number; readonly of: number };

const fill = (argv: readonly string[], v: Readonly<Record<string, string>>): string[] => argv.map((a) => a.replace(/\{(from|to|chunk|workers|out)\}/g, (_, k: string) => v[k] ?? ""));

function writeAtomic(file: string, value: unknown): void {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(value, null, 2)}\n`);
  renameSync(tmp, file);
}

/** The result as written: signed with the machine's key, made when the machine has none. */
/**
 * Cores the harness's own processes may hold above the machine's slots before the over-slots window starts. A lock
 * whose every slot is held by a busy worker reads a little over its slots, since the runners that hold none work
 * too: 8.1 cores against 8 slots halted two games' gate jobs on 2026-12-14 as they did what the lock gave them. A
 * process the lock does not count holds a whole core, which this still catches.
 */
export const OVER_SLOTS_MARGIN = 1;

export function signedResult(key: string, value: Record<string, unknown>): Record<string, unknown> {
  // Signed as it will be read back: JSON drops what it cannot hold (an undefined, a NaN) before the signature covers it.
  const { sig: _drop, ...rest } = JSON.parse(JSON.stringify(value)) as Record<string, unknown> & { sig?: unknown };
  return { ...rest, sig: signerAt(key, true)!.sign(rest) };
}

/** The command a chunk of the spec runs, as the spec writes it. */
const chunkCmd = (spec: JobSpec, c: JobChunk): readonly string[] => c.cmd ?? spec.cmd!;

/**
 * The chunks already on disk that count: each parses (a chunk killed half way left none), its signature verifies with
 * `key`, and it ran the command its chunk runs now. `refused` names the chunk files on disk that do not count; those
 * chunks run again.
 */
export function chunksOnFile(dir: string, spec: JobSpec, key: string): { readonly done: ChunkFile[]; readonly refused: readonly string[] } {
  const byId = new Map(spec.chunks.map((c) => [c.id, c]));
  const done: ChunkFile[] = [];
  const refused: string[] = [];
  if (!existsSync(dir)) return { done, refused };
  const signer = signerAt(key, false);
  for (const f of readdirSync(dir)) {
    const c = f.endsWith(".json") ? byId.get(f.slice(0, -5)) : undefined;
    if (c === undefined) continue;
    let chunk: ChunkFile & { readonly sig?: string };
    try {
      chunk = JSON.parse(readFileSync(join(dir, f), "utf8")) as ChunkFile & { readonly sig?: string };
    } catch {
      // a file that does not parse is not a chunk: it runs again
      continue;
    }
    const own = signer !== null && signer.verify(chunk) && JSON.stringify(chunk.cmd) === JSON.stringify(chunkCmd(spec, c));
    if (own) done.push(chunk);
    else refused.push(c.id);
  }
  return { done, refused };
}

/** The chunks already on disk that count (chunksOnFile). */
export const chunksDone = (dir: string, spec: JobSpec, key: string): ChunkFile[] => chunksOnFile(dir, spec, key).done;

/** Takes the job's lock for this hold (`text`), or says who holds it. A lock whose process is gone is taken over; a lock
 * read before its holder's id is in is never a gone one (run/lanes.ts `tryLock`). */
function takeLock(file: string, text: string): number | null {
  mkdirSync(dirname(file), { recursive: true });
  for (let i = 0; i < 2; i++) {
    const held = tryLock(file, text);
    if (held === true) return null;
    if (held > 1) return held;
  }
  return -1;
}

/** Runs the job: the bill, the floor, the chunks under the lock, the result. */
export async function runJob(o: JobOptions): Promise<JobOut> {
  const print = o.print ?? ((l: string) => console.log(l));
  const spec = o.spec;
  const n = spec.chunks.length;
  const lock = join(o.chunks, "job.lock");
  const hold = lockText();
  const holder = takeLock(lock, hold);
  if (holder !== null) {
    print(`job ${o.stage}: already running${holder > 0 ? ` (process ${holder})` : ""}; this start does nothing`);
    return { code: 1, done: 0, of: n };
  }
  const key = o.key ?? keyFile(o.cwd);
  const writeResult = (value: Record<string, unknown>): void => writeAtomic(o.out, signedResult(key, value));
  const started = join(o.chunks, "started");
  let stopReason: { reason: "over-slots" | "disk-floor"; message: string } | null = null;
  let watch: ReturnType<typeof setInterval> | null = null;
  try {
    // A chunk a killed start left running is stopped first: it would write a chunk this start writes again.
    const left = await reapStage({ roots: [], recorded: [started] });
    if (left.stopped.length > 0) print(`stopped ${left.stopped.length} process${left.stopped.length === 1 ? "" : "es"} a killed start of this job left running`);
    for (const f of existsSync(o.chunks) ? readdirSync(o.chunks) : []) if (f.endsWith(".tmp")) rmSync(join(o.chunks, f), { force: true });

    const { done, refused } = chunksOnFile(o.chunks, spec, key);
    for (const l of billLines(o.stage, o.round, spec, done, o.place ?? null)) print(l);
    if (refused.length > 0) print(`  not counted, run again: ${refused.length} chunk file${refused.length === 1 ? "" : "s"} on disk this job's runner did not write for its command as it stands (${refused.join(", ")})`);
    const doneIds = new Set(done.map((c) => c.id));
    const todo = spec.chunks.filter((c) => !doneIds.has(c.id));

    const volume = volumeAt(o.chunks);
    const outputLeft = ((spec.outputBytes ?? 50 * MB) * todo.length) / n;
    const room = (): boolean => {
      const f = fits(volume, outputLeft, `job ${o.stage}'s output`);
      if (!f.ok) stopReason = { reason: "disk-floor", message: f.lines.join(" ") };
      return f.ok;
    };
    if (todo.length > 0 && !room()) {
      print(stopReason!.message);
      writeResult({ job: { stage: o.stage, round: o.round, game: o.game, complete: false, done: done.length, of: n }, halt: stopReason, decisions: [] });
      return { code: 1, done: done.length, of: n };
    }
    if (todo.length > 0) print(`  disk: ${fits(volume, outputLeft, "the output left").lines[0]}`);

    // DESIGN 2.8: the harness's own process tree above its slots for 20 minutes halts the run.
    // The slots the lock hands out (YARD_LOCK_SLOTS where set): a job on the second machine is held to the slots given there.
    const os = o.overSlots ?? { windowMs: LIMITS["halt.over-slots"].value * 60_000, sampleMs: 60_000, slots: capacity() };
    let overSince: number | null = null;
    const sample = os.sample ?? (() => loadSplit({ roots: o.roots ?? [o.cwd] }).own);
    watch = setInterval(() => {
      const own = sample();
      const now = Date.now();
      if (own <= os.slots + OVER_SLOTS_MARGIN) overSince = null;
      else if (overSince === null) overSince = now;
      else if (now - overSince >= os.windowMs && stopReason === null) {
        stopReason = { reason: "over-slots", message: `the harness's own processes held ${own.toFixed(1)} cores against ${os.slots} slots for ${Math.round((now - overSince) / 60_000)} minutes` };
        void reapStage({ roots: [], recorded: [started] });
      }
    }, os.sampleMs);
    watch.unref();

    const t0 = Date.now();
    let count = done.length;
    // Where the job stands, while it runs (run/progress.ts): its chunks done of how many and the one running, and the
    // progress files its chunks' tools write, so `yard status` and `yard wait` find them. A job's chunks are different
    // measures, so no fence is drawn over their times: each tool draws its own over its own chunks.
    const progressFile = jobProgressOf(o.chunks);
    const startedAt = new Date().toISOString();
    const parts = [...new Set(spec.chunks.flatMap((c) => {
      const f = progressOf(c.cmd ?? spec.cmd ?? [], spec.cwd ? resolve(o.cwd, spec.cwd) : o.cwd);
      return f === null ? [] : [f];
    }))];
    let current: { readonly c: JobChunk; readonly at: number } | null = null;
    const put = (state: Progress["state"], error: string | null = null): void => {
      const now = Date.now();
      writeProgress(progressFile, {
        version: 1,
        tool: `job:${o.stage}`,
        game: o.game,
        pid: process.pid,
        started: startedAt,
        updated: new Date(now).toISOString(),
        state,
        total: n,
        done: count,
        cached: done.length,
        running: current === null ? [] : [{ key: current.c.id, arm: current.c.id, seeds: [current.c.from ?? 0, Math.max(current.c.from ?? 0, (current.c.to ?? 1) - 1)], started: new Date(current.at).toISOString(), seconds: (now - current.at) / 1000 }],
        fence: null,
        fenceWhy: "a job's chunks are different measures: each tool draws its own fence over its own chunks",
        stuck: [],
        stopped: null,
        error,
        parts,
      });
    };
    const beat = setInterval(() => put("running"), 30_000);
    beat.unref();
    put("running");
    try {
    for (const c of todo) {
      if (stopReason !== null || !room()) break;
      const budgetLeft = spec.wallBudget * 1000 - (Date.now() - t0);
      if (budgetLeft <= 0) {
        print(`job ${o.stage}: past its wall budget of ${hours(spec.wallBudget)} h; ${count} of ${n} chunks done; start it again to continue`);
        return { code: 3, done: count, of: n };
      }
      const file = join(o.chunks, `${c.id}.json`);
      const tmp = `${file}.out.${process.pid}.tmp`;
      const argv = c.cmd ?? spec.cmd!;
      current = { c, at: Date.now() };
      put("running");
      // Every claim a chunk makes is a measure's: a stage's end goes before it (packages/lock shares.ts).
      const play = async (slots: number, env: Readonly<Record<string, string>>, at: Away | null = null) => {
        const vals = { from: String(c.from ?? ""), to: String(c.to ?? ""), chunk: c.id, workers: String(slots), out: tmp };
        const filled = fill(argv, vals);
        const cwdOf = spec.cwd ? resolve(o.cwd, spec.cwd) : o.cwd;
        const cmd = at === null ? filled : [process.execPath, join(YARD, "harness", "jobs", "away.ts"), "--machine", JSON.stringify(at.machine), "--game", o.game, "--chunk", c.id, "--yard", cwdOf, "--runs", at.runs, "--sha", at.sha, "--out", tmp, ...(c.slots === "tool" ? [] : ["--covered", String(slots)]), "--", ...filled];
        const t = Date.now();
        // A tool chunk is covered by no lease, the job's or one the job itself ran under: its pools ask the lock.
        const { [COVER_ENV]: _outer, ...own } = process.env;
        const res = await runTracked(started, `chunk-${c.id.toLowerCase()}`, cmd[0]!, cmd.slice(1), spec.cwd ? resolve(o.cwd, spec.cwd) : o.cwd, budgetLeft, { ...(c.slots === "tool" ? own : process.env), ...env, [KIND_ENV]: "measure", YARD_JOB_CHUNK: c.id, YARD_JOB_WORKERS: String(slots) });
        return { res, slots, ms: Date.now() - t };
      };
      // A measure runs where the machines file says; there it takes that machine's slots, and holds none here.
      const away = c.measure === true && o.away ? o.away : null;
      const r =
        away !== null
          ? await play(Math.min(spec.workers, away.machine.workers), {}, away)
          : c.slots === "tool"
            ? await play(spec.workers, {})
            : await withSlots(spec.workers, ({ slots, env }) => play(slots, env), { what: `job ${o.stage} ${c.id}`, kind: "measure" });
      if (stopReason !== null) break;
      if (r.res.hung) {
        rmSync(tmp, { force: true });
        // The next start prices this chunk from the time it ran here, so its budget grows (estimate.ts `stoppedChunk`).
        writeAtomic(stoppedFile(o.chunks, c.id), { id: c.id, ms: r.ms, slots: r.slots, at: new Date().toISOString() });
        print(`job ${o.stage}: chunk ${c.id} ran past the wall budget of ${hours(spec.wallBudget)} h and was stopped; ${count} of ${n} chunks done; start it again to continue`);
        return { code: 3, done: count, of: n };
      }
      if (r.res.code !== 0) {
        rmSync(tmp, { force: true });
        print(`job ${o.stage}: chunk ${c.id} failed (exit ${r.res.code}): ${(r.res.err || r.res.out).trim().split("\n").slice(-3).join(" ")}`);
        return { code: 1, done: count, of: n };
      }
      let result: unknown;
      try {
        result = JSON.parse(existsSync(tmp) ? readFileSync(tmp, "utf8") : r.res.out);
      } catch {
        rmSync(tmp, { force: true });
        print(`job ${o.stage}: chunk ${c.id} wrote no JSON to {out} or its output`);
        return { code: 1, done: count, of: n };
      }
      rmSync(tmp, { force: true });
      rmSync(stoppedFile(o.chunks, c.id), { force: true });
      writeAtomic(file, signedResult(key, { id: c.id, ...(c.from === undefined ? {} : { from: c.from }), ...(c.to === undefined ? {} : { to: c.to }), ms: r.ms, slots: r.slots, at: new Date().toISOString(), cmd: argv, ...(away === null ? {} : { machine: away.machine.name }), result } satisfies ChunkFile));
      count++;
      current = null;
      put("running");
      print(`  chunk ${c.id}: ${count} of ${n} in ${(r.ms / 1000).toFixed(1)} s on ${r.slots} worker${r.slots === 1 ? "" : "s"}`);
    }
    } finally {
      clearInterval(beat);
      current = null;
      put(count === n ? "done" : "failed", count === n ? null : stopReason !== null ? (stopReason as { message: string }).message : `${count} of ${n} chunks done when this start ended`);
    }
    if (stopReason !== null) {
      const why = stopReason as { reason: "over-slots" | "disk-floor"; message: string };
      print(`job ${o.stage}: halted: ${why.message}`);
      writeResult({ job: { stage: o.stage, round: o.round, game: o.game, complete: false, done: count, of: n }, halt: why, decisions: [] });
      return { code: 1, done: count, of: n };
    }

    const all = chunksDone(o.chunks, spec, key);
    const byId = new Map(all.map((c) => [c.id, c]));
    const ordered = spec.chunks.map((c) => byId.get(c.id)!);
    const threadSeconds = ordered.reduce((a, c) => a + (c.ms / 1000) * c.slots, 0);
    const wall = ordered.reduce((a, c) => a + c.ms / 1000, 0);
    // A chunk whose result the fold cannot read fails the job by name: no result is written, and the chunks stay.
    let measured: { readonly measured?: unknown } = {};
    try {
      if (spec.combine) measured = { measured: spec.combine(ordered.map((c) => c.result)) };
    } catch (e) {
      print(`job ${o.stage}: the chunks do not fold: ${e instanceof Error ? e.message : String(e)}`);
      return { code: 1, done: n, of: n };
    }
    writeResult({
      job: {
        stage: o.stage,
        round: o.round,
        game: o.game,
        what: spec.what,
        complete: true,
        chunks: n,
        bill: { arms: spec.arms, ...("fixed" in spec ? { fixed: spec.fixed, of: spec.of } : { seeds: spec.seeds, interval: spec.interval }), estimateThreadHours: (spec.chunkThreadSeconds * n) / 3600, measuredThreadHours: threadSeconds / 3600, wallHours: wall / 3600 },
        ...(spec.lacks && spec.lacks.length > 0 ? { lacks: spec.lacks } : {}),
      },
      // Each chunk's file, from the result's own folder: no absolute path enters the run folder git tracks.
      chunks: ordered.map((c) => ({ id: c.id, file: relative(dirname(o.out), join(o.chunks, `${c.id}.json`)) })),
      ...measured,
      decisions: [],
    });
    print(`job ${o.stage}: done, ${n} chunks; ${hours(threadSeconds)} thread-hours measured against ${hours(spec.chunkThreadSeconds * n)} estimated; ${hours(wall)} h of chunk wall time`);
    return { code: 0, done: n, of: n };
  } finally {
    if (watch !== null) clearInterval(watch);
    unlock(lock, hold);
  }
}

/**
 * A job's measures on `machine`, at the commit the folder the job runs in holds, or here (null) when that folder has no
 * commit or the job's chunks lie in no game's runs folder. What is not committed in that folder is not measured there,
 * and the job says so.
 */
export function awayOf(cwd: string, game: string, out: string, chunks: string, machine: Machine, print: (line: string) => void): Away | null {
  const git = (args: readonly string[]) => spawnSync("git", ["-C", cwd, ...args], { encoding: "utf8" });
  const sha = git(["rev-parse", "HEAD"]).stdout.trim();
  const runs = runsOf(out) ?? runsOfChunks(game, chunks);
  if (!/^[0-9a-f]{40}$/.test(sha) || runs === null) {
    print(`  the measures run here: ${runs === null ? "the job's chunks are not in a game's runs folder" : "the folder the job runs in has no commit"}, which the other machine checks out`);
    return null;
  }
  const dirty = git(["status", "--porcelain", "--untracked-files=no", "--", "."]).stdout.split("\n").filter(Boolean).length;
  print(`  the measures run on ${machine.name} at ${sha.slice(0, 12)}, on at most ${machine.workers} of its workers${dirty > 0 ? `; ${dirty} file${dirty === 1 ? "" : "s"} changed here and not committed ${dirty === 1 ? "is" : "are"} not measured there` : ""}`);
  return { machine, sha, runs };
}

/**
 * Where a job runs and its wall budget (harness/jobs/estimate.ts): the chunks left priced from their last finished
 * runs, each place the machines file of `repo` allows priced by its speed and the jobs running there, the one that would
 * finish first chosen, and here when that one is full. With no repository (a job run outside a checkout), here.
 */
export function jobPlace(o: { readonly repo: string | null; readonly game: string; readonly out: string; readonly chunks: string; readonly spec: JobSpec; readonly done: readonly string[]; readonly hereSlots: number; readonly cwd?: string; readonly hereSlow?: number }): { readonly place: JobPlace; readonly refused: readonly string[] } {
  const m = o.repo === null ? { here: { jobs: null, speed: null }, away: [], refused: [] } : machinesOf(o.repo);
  const runs = runsOf(o.out) ?? runsOfChunks(o.game, o.chunks);
  const left: JobSpec = { ...o.spec, chunks: o.spec.chunks.filter((c) => !o.done.includes(c.id)) };
  const speedOf = (name: string) => speedFactor(m.here.speed, m.away.find((x) => x.name === name)?.speed ?? null);
  const est = estimateChunks(left, o.game, runs, o.chunks, speedOf, o.cwd ?? null);
  const place = placeJob(o.spec, est, m.here, m.away, o.hereSlots, (p) => (o.repo === null ? 0 : runningAt(o.repo, p).length), o.hereSlow ?? 1);
  return { place, refused: m.refused };
}

/**
 * How many times slower than free this machine plays now for a load from outside the harness: the bench's reading,
 * its budget scale without the cap. Read only where the job has a choice of place (a measure chunk and a machine the
 * machines file names for measures); 1 otherwise, and when the machine cannot be read.
 */
export async function hereSlowNow(repo: string | null, spec: JobSpec): Promise<number> {
  if (repo === null || !spec.chunks.some((c) => c.measure === true) || machinesOf(repo).away.length === 0) return 1;
  try {
    const [{ bench, scaleFrom }, { laneRoots }] = await Promise.all([import("../run/bench.ts"), import("./bench.ts")]);
    const r = await bench({ roots: laneRoots(repo), pids: [process.pid] });
    return scaleFrom(r.slowdown, r.load, Number.POSITIVE_INFINITY).scale;
  } catch {
    return 1;
  }
}

/**
 * The runs folder of a gate job's chunks folder at <runs>/<game>/jobs/..., or null. Read by the path's parts: the
 * pattern written here before was not a valid one, so every gate's job crashed at its start once a machines file named
 * a second machine (the fourth game's T5 gate, 2026-12-14).
 */
export function runsOfChunks(game: string, chunks: string): string | null {
  const parts = resolve(chunks).split(/[/\\]/);
  const i = parts.findLastIndex((p, k) => p === game && parts[k + 1] === "jobs");
  return i <= 0 ? null : parts.slice(0, i).join(sep);
}

/** The runs folder of a result file at <runs>/<game>/results/<stage>/r<n>/p<k>.json, or null. */
export function runsOf(out: string): string | null {
  const m = /^(.*)[/\\][^/\\]+[/\\]results[/\\][^/\\]+[/\\]r\d+[/\\]p\d+\.json$/.exec(resolve(out));
  return m === null ? null : m[1]!;
}

/** The chunks' folder for a result file at runs/<game>/results/<stage>/r<n>/p<k>.json: runs/<game>/jobs/<stage>/r<n>/p<k>. */
export const chunksFor = (out: string): string => chunksOfOut(out);

export async function main(argv: readonly string[]): Promise<number> {
  const usage = "usage: pnpm yard job <stage> --game <id> --round <n> --out <file> [--spec <file.json>] [--chunks <folder>] [--bill]";
  let values: { game?: string; round?: string; out?: string; spec?: string; chunks?: string; bill?: boolean };
  let positionals: string[];
  try {
    ({ values, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, round: { type: "string" }, out: { type: "string" }, spec: { type: "string" }, chunks: { type: "string" }, bill: { type: "boolean" } } }));
  } catch (e) {
    console.error(`yard job: ${e instanceof Error ? e.message : String(e)}\n${usage}`);
    return 2;
  }
  const [stage] = positionals;
  const round = Number(values.round);
  if (stage === undefined || values.game === undefined || !/^[a-z0-9][a-z0-9-]*$/.test(values.game) || !Number.isInteger(round) || round < 1 || values.out === undefined) {
    console.error(usage);
    return 2;
  }
  const runs = runsOf(values.out);
  const ctx: JobCtx = { game: values.game, stage, round, yard: YARD, ...(runs === null ? {} : { runs }) };
  let spec: JobSpec | null;
  try {
    spec = await loadSpec(ctx, values.spec === undefined ? null : resolve(values.spec));
  } catch (e) {
    console.error(`yard job: ${e instanceof Error ? e.message : String(e)}`);
    return 2;
  }
  if (spec === null) {
    console.error(`yard job: no job is defined for ${stage}: pass --spec <file.json>, or the unit that owns ${stage}'s measurement writes harness/jobs/${stage.replace(":", "-")}.job.ts`);
    return 2;
  }
  const out = resolve(values.out);
  const chunks = values.chunks === undefined ? chunksFor(out) : resolve(values.chunks);
  let repo: string | null = null;
  try {
    repo = topOf(process.cwd());
  } catch {
    repo = null;
  }
  const done = chunksDone(chunks, spec, keyFile(process.cwd()));
  const hereSlow = await hereSlowNow(repo, spec);
  const { place, refused } = jobPlace({ repo, game: values.game, out, chunks, spec, done: done.map((c) => c.id), hereSlots: capacity(), cwd: spec.cwd ? resolve(process.cwd(), spec.cwd) : process.cwd(), hereSlow });
  if (values.bill) {
    for (const l of billLines(stage, round, { ...spec, wallBudget: place.wallBudget }, done, place)) console.log(l);
    return 0;
  }
  if (existsSync(out)) {
    try {
      const prior = JSON.parse(readFileSync(out, "utf8")) as { job?: { complete?: boolean } };
      if (prior.job?.complete === true) {
        console.log(`job ${stage}, round ${round}: done already (${out})`);
        return 0;
      }
    } catch {
      // half a file: the job runs and writes it whole
    }
  }
  const { laneRoots } = await import("./bench.ts");
  let roots: readonly string[] = [];
  try {
    roots = laneRoots(topOf(process.cwd()));
  } catch {
    roots = [];
  }
  // A measuring job runs at the machine's lowest priority, and every process it starts after it (harness unit HX, gap
  // 1): between the lock's grants the cores go to a stage's end and the rounds' own work first.
  try {
    setPriority(19);
  } catch {
    // a system that refuses it: the lock's grant still puts a stage's end first
  }
  for (const why of refused) console.log(`  the measures run here: the machines file is refused: ${why}`);
  const away = place.at.machine === null ? null : awayOf(process.cwd(), values.game, out, chunks, place.at.machine, (l) => console.log(l));
  // The job counts at the place it runs for its life, so the next job prices that place by it (run/jobs-at.ts).
  const release = repo === null ? () => undefined : holdPlace(repo, away === null ? "here" : away.machine.name, { game: values.game, stage, out });
  try {
    const r = await runJob({ stage, game: values.game, round, out, spec: { ...spec, wallBudget: place.wallBudget }, chunks, cwd: process.cwd(), roots: roots.length > 0 ? roots : [process.cwd()], away, place });
    return r.code;
  } finally {
    release();
  }
}

