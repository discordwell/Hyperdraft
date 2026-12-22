// Where a long measure stands while it runs (harness unit HW, gap 2). The second game's A3 gate stood nine hours on
// 2026-12-13: its growth measure had 199 of 200 chunks done and the last sat inside one decision of the measuring
// player for more than five hours, printing nothing, and nothing told the session. Each lab tool now writes a progress
// file as it runs (builder B's pools: packages/discover/src/pool.ts, packages/sim/src/pool.ts), and a job writes one
// for its chunks (cmd/job.ts); the runner reads them for `pnpm yard status`, STATUS.md and `pnpm yard wait`.
//
// The file, version 1 (agreed in yard/notes/harness-HW-a.notes.md and harness-HW-b.notes.md):
//   path     the tool's `--progress <file>`, else its `--out` file with `.json` replaced by `.progress.json`; none
//            without either. A job's is `<chunks>/progress.json`.
//   writer   the tool's main thread, whole each time (a temporary file, then rename): as each chunk starts and ends and
//            every 30 s while it lives, so `updated` stops moving only when its process is gone or its main thread is
//            held.
// The rule that names a chunk stuck (a fence over the finished chunks' times) and the harder bound that stops the tool
// are the writer's; the reader decides nothing from the times and says what the file says.

import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { type LaunchedJob, gateJobPlanFile, jobAlive, launchedJobs, readJobPlan, readingPlanFile } from "./job-start.ts";
import { PARTS } from "./seen.ts";

export type Seeds = readonly [number, number];

export type ChunkRunning = { readonly key: string; readonly arm: string; readonly seeds: Seeds; readonly started: string; readonly seconds: number };
export type ChunkStuck = { readonly key: string; readonly arm: string; readonly seeds: Seeds; readonly seconds: number; readonly replay: string };

export type Progress = {
  readonly version: 1;
  readonly tool: string;
  readonly game: string;
  readonly pid: number;
  readonly started: string;
  readonly updated: string;
  readonly state: "running" | "done" | "stopped" | "failed";
  readonly total: number;
  readonly done: number;
  readonly cached: number;
  /** Oldest first. */
  readonly running: readonly ChunkRunning[];
  /** Seconds; null until enough chunks have finished, with `fenceWhy` saying why. */
  readonly fence: { readonly basis: number; readonly q1: number; readonly q3: number; readonly iqr: number; readonly stuck: number; /** Null while too few chunks have finished to stop a measure on. */ readonly stop: number | null } | null;
  readonly fenceWhy: string | null;
  readonly stuck: readonly ChunkStuck[];
  readonly stopped: { readonly fault: "lab.chunk-stuck"; readonly key: string; readonly arm: string; readonly seeds: Seeds; readonly seconds: number; readonly replay: string } | null;
  readonly error: string | null;
  /** A job's own file only: the progress files its chunks' tools write, so a reader of the job finds them. */
  readonly parts?: readonly string[];
};

/** A heartbeat older than this, with its writer's process gone, is a tool that stopped without a word. */
export const SILENT_MS = 90_000;

/** The progress file a command writes, from its own flags: `--progress`, else `--out` with `.progress.json`. */
export function progressOf(argv: readonly string[], cwd: string): string | null {
  const flag = (name: string): string | null => {
    for (let i = 0; i < argv.length; i++) {
      const a = argv[i]!;
      if (a === name && i + 1 < argv.length) return argv[i + 1]!;
      if (a.startsWith(`${name}=`)) return a.slice(name.length + 1);
    }
    return null;
  };
  const own = flag("--progress");
  if (own !== null) return resolve(cwd, own);
  const out = flag("--out");
  if (out === null || out.includes("{")) return null;
  return resolve(cwd, out.replace(/\.json$/, "") + ".progress.json");
}

/** A progress file read at the boundary; null when it is missing, torn or of another version. */
export function readProgress(file: string): Progress | null {
  if (!existsSync(file)) return null;
  try {
    const p = JSON.parse(readFileSync(file, "utf8")) as Progress;
    if (p.version !== 1 || typeof p.total !== "number" || typeof p.done !== "number" || !Array.isArray(p.running)) return null;
    return { ...p, running: p.running ?? [], stuck: p.stuck ?? [], stopped: p.stopped ?? null, fence: p.fence ?? null, fenceWhy: p.fenceWhy ?? null, error: p.error ?? null, cached: p.cached ?? 0 };
  } catch {
    return null;
  }
}

/** Writes a progress file whole: a temporary file in its folder, then rename. */
export function writeProgress(file: string, p: Progress): void {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, `${JSON.stringify(p, null, 1)}\n`);
  renameSync(tmp, file);
}

const alive = (pid: number): boolean => {
  if (!(pid > 1)) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

/** A span of seconds as a person reads it: "41 s", "12 min", "5.2 h". */
export function span(seconds: number): string {
  if (seconds < 120) return `${Math.round(seconds)} s`;
  if (seconds < 7200) return `${Math.round(seconds / 60)} min`;
  return `${Math.round(seconds / 360) / 10} h`;
}

const seedsSaid = (s: Seeds): string => (s[0] === s[1] ? `seed ${s[0]}` : `seeds ${s[0]} to ${s[1]}`);

/** Where a measure stands, as lines: its count, its oldest running chunk, each stuck one with the command that plays it
 * alone, and a stop. `now` is the clock; ages are counted from a chunk's start, never from the heartbeat. */
export function progressLines(p: Progress, now: string, isAlive: (pid: number) => boolean = alive): readonly string[] {
  const at = Date.parse(now);
  const age = (iso: string) => Math.max(0, (at - Date.parse(iso)) / 1000);
  const head = `${p.tool}: ${p.done} of ${p.total} chunks done${p.cached > 0 ? ` (${p.cached} from the cache)` : ""}`;
  const lines: string[] = [];
  if (p.state === "done") return [`${head}; finished`];
  if (p.state === "stopped" && p.stopped !== null)
    return [`${head}; STOPPED (${p.stopped.fault}): chunk ${p.stopped.key} (${p.stopped.arm}, ${seedsSaid(p.stopped.seeds)}) ran ${span(p.stopped.seconds)}, past the hard bound${p.fence?.stop ? ` of ${span(p.fence.stop)}` : ""}. It plays alone with: ${p.stopped.replay}`];
  if (p.state === "failed") return [`${head}; FAILED: ${p.error ?? "no reason written"}`];
  const silent = !isAlive(p.pid) && at - Date.parse(p.updated) > SILENT_MS;
  const oldest = p.running[0];
  lines.push(`${head}${oldest ? `; oldest running ${oldest.key} (${oldest.arm}, ${seedsSaid(oldest.seeds)}) for ${span(age(oldest.started))}` : ""}${silent ? `; STOPPED WITHOUT A WORD: process ${p.pid} is gone, last heard ${span(age(p.updated))} ago` : ""}`);
  lines.push(p.fence === null ? `  no stuck fence yet: ${p.fenceWhy ?? "too few chunks finished"}` : `  a chunk is stuck past ${span(p.fence.stuck)} (the fence over ${p.fence.basis} finished chunks, Q3 ${span(p.fence.q3)})${p.fence.stop === null ? `; no stop yet: ${p.fenceWhy ?? "too few chunks finished"}` : `, and stopped past ${span(p.fence.stop)}`}`);
  for (const s of p.stuck) lines.push(`  STUCK: chunk ${s.key} (${s.arm}, ${seedsSaid(s.seeds)}) running ${span(Math.max(s.seconds, age(p.running.find((r) => r.key === s.key)?.started ?? now)))}; it plays alone with: ${s.replay}`);
  return lines;
}

/**
 * A job's own progress file: beside its chunks' folder, never in it (`<chunks>.progress.json`, as a tool's is beside its
 * result). The folder's `.json` files are its chunks and nothing else: a progress file inside it was read as a chunk
 * (harness/test/machine/job.test.ts, red on the trunk since HW-2b), and a chunk named `progress` would have written over it.
 */
export const jobProgressOf = (chunks: string): string => `${chunks.replace(/[/\\]+$/, "")}.progress.json`;

/**
 * The job's progress file a reader finds: beside the chunks, or, for a job started by a runner from before harness
 * unit HX (2026-12-14) and still running across its merge, inside them. Remove once no such job runs.
 */
export const jobProgressAt = (chunks: string): string => {
  const now = jobProgressOf(chunks);
  const before = join(chunks, "progress.json");
  return !existsSync(now) && existsSync(before) ? before : now;
};

/** The progress files a job's chunks write, from their commands, and the job's own; each that exists. */
export function jobProgressFiles(chunks: string, cmds: readonly (readonly string[])[], cwd: string): readonly string[] {
  const own = jobProgressAt(chunks);
  const tools = cmds.map((c) => progressOf(c, cwd)).filter((f): f is string => f !== null);
  return [own, ...new Set(tools)].filter((f) => existsSync(f));
}

/**
 * A background process the run waits on: a stage's job part, or the reading of a landed commit. `chunks`: the folder its
 * measures' chunks and progress file are in, or null while it makes none. `ended`: whether it wrote all it was started for.
 */
export type Watched = { readonly name: string; readonly label: string; readonly job: LaunchedJob; readonly chunks: string | null; readonly ended: () => boolean };

/**
 * Where every measure of a game stands now, as lines for STATUS.md, `yard status` and `yard wait`: each running job (a
 * stage's job part or a reading's measures) with its own count and each of its tools' files, then any other lab tool still
 * writing in the run's `lab/` folder (a check run by hand making its measure in line). Files are named from the run folder.
 */
export function measuresNow(dir: string, watched: readonly Watched[], now: string, isAlive: (j: LaunchedJob) => boolean = (j) => jobAlive(j.plan)): readonly string[] {
  const lines: string[] = [];
  const seen = new Set<string>();
  const shown = (f: string) => relative(dir, f);
  for (const w of watched) {
    if (!isAlive(w.job)) continue;
    lines.push(`- ${w.label} (process ${w.job.plan.pid}, since ${w.job.plan.started ?? "its start"}; its log ${shown(w.job.plan.log)})`);
    if (w.chunks === null) continue;
    const own = jobProgressAt(w.chunks);
    const p = readProgress(own);
    seen.add(own);
    if (p === null) {
      lines.push("  no progress file yet");
      continue;
    }
    lines.push(...progressLines(p, now).map((l) => `  ${l}`));
    for (const f of p.parts ?? []) {
      seen.add(resolve(f));
      const q = readProgress(f);
      if (q !== null && q.state !== "done") lines.push(...progressLines(q, now).map((l) => `    ${l}`));
    }
  }
  const lab = join(dir, "lab");
  for (const f of existsSync(lab) ? readdirSync(lab).filter((x) => x.endsWith(".progress.json")).sort() : []) {
    const file = join(lab, f);
    if (seen.has(resolve(file))) continue;
    const p = readProgress(file);
    if (p === null || p.state === "done") continue;
    lines.push(...progressLines(p, now).map((l, i) => (i === 0 ? `- ${l} (${shown(file)})` : `  ${l}`)));
  }
  return lines;
}

/** Each stuck or stopped chunk named by the files of the watched jobs and the lab folder, as `<file>|<key>`. */
export function stuckKeys(dir: string, watched: readonly Watched[]): ReadonlySet<string> {
  const files = [...watched.flatMap((w) => (w.chunks === null ? [] : [jobProgressAt(w.chunks), ...(readProgress(jobProgressAt(w.chunks))?.parts ?? [])])), ...(existsSync(join(dir, "lab")) ? readdirSync(join(dir, "lab")).filter((x) => x.endsWith(".progress.json")).map((x) => join(dir, "lab", x)) : [])];
  const out = new Set<string>();
  for (const f of new Set(files.map((x) => resolve(x)))) {
    const p = readProgress(f);
    if (p === null) continue;
    for (const s of p.stuck) out.add(`${f}|${s.key}`);
    if (p.stopped !== null) out.add(`${f}|${p.stopped.key}|stopped`);
  }
  return out;
}

/** A job's chunks' folder for its result file: `<runs>/<game>/results/<stage>/r<n>/p<k>.json` keeps them in
 * `<runs>/<game>/jobs/<stage>/r<n>/p<k>`; any other result file, beside it with `.chunks`, or without `.json` for a
 * reading's measures (`jobs/<stage>/r<n>/gate/<key>.json`, its chunks in `<key>/`). */
export function chunksOfOut(out: string): string {
  const m = /^(.*)[/\\]results[/\\]([^/\\]+)[/\\](r\d+)[/\\](p\d+)\.json$/.exec(resolve(out));
  if (m !== null) return join(m[1]!, "jobs", m[2]!, m[3]!, m[4]!);
  return /[/\\]jobs[/\\][^/\\]+[/\\]r\d+[/\\]gate[/\\][^/\\]+\.json$/.test(resolve(out)) ? resolve(out).replace(/\.json$/, "") : `${resolve(out)}.chunks`;
}

/** The background processes of a game the runner waits on: each stage's running job part, and each reading. */
export function watchedOf(dir: string, s: { readonly stages: Parameters<typeof launchedJobs>[1]; readonly readings: readonly { readonly stage: string; readonly round: number; readonly commit: string }[] }): readonly Watched[] {
  return [
    ...launchedJobs(dir, s.stages).map((job): Watched => ({ name: `${job.stage}'s job`, label: `${job.stage}'s job (round ${job.round})`, job, chunks: chunksOfOut(job.plan.out), ended: () => existsSync(job.plan.out) })),
    ...s.readings.flatMap((r): Watched[] => {
      const plan = readJobPlan(readingPlanFile(dir, r.stage, r.round));
      if (plan === null || plan.pid === undefined) return [];
      const measures = readJobPlan(gateJobPlanFile(dir, r.stage, r.round));
      const ended = (): boolean => {
        try {
          const got = JSON.parse(readFileSync(plan.out, "utf8")) as Readonly<Record<string, unknown>>;
          return PARTS.every((p) => (got[p] ?? null) !== null);
        } catch {
          return false;
        }
      };
      return [{ name: `${r.stage}'s reading`, label: `${r.stage}'s reading of round ${r.round} at ${r.commit.slice(0, 12)}`, job: { stage: r.stage, round: r.round, part: -1, plan: { ...plan, pid: plan.pid } }, chunks: measures === null ? null : chunksOfOut(measures.out), ended }];
    }),
  ];
}
