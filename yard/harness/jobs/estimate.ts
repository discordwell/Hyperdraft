// A job's estimate, where it runs and its wall budget (harness unit HY, gaps 1b and 1c). Before, every chunk was priced
// at one flat figure the spec named: the block world's gate said "3.5 thread-hours, about 0.9 h of wall time" where
// its first chunk alone ran 85 minutes; and the job ran where the machines file said, however many jobs ran there:
// three jobs sent at once to the second machine, which plays a census chunk about four times slower a worker, ran
// slower than one here.
//
// Each chunk is priced from the last finished run of the same measure for the same game, in thread-seconds at this
// machine's speed:
//   - a lab tool's chunk (`lab`: the base of its result in the game's lab folder) by what its chunks took (discover's
//     `lastTiming`: the tool's timing file, else a done progress file's quartiles), as if no chunk were answered from
//     a cache;
//   - any other chunk by its own file from an earlier job of the game (`ms` on `slots` workers);
//   - with neither, the spec's flat figure, said so.
// A time measured on another machine is made this machine's by the two machines' measured speeds (the machines file).
// Each place a chunk may run (here, and each machine the file names for measures) is priced by its speed a worker and
// the workers this job would get there beside the jobs already running (run/jobs-at.ts); the job runs where it would
// finish first, unless that machine runs its most jobs at once, when it runs here. This machine is priced at what it
// plays now: on 2026-12-16 a gate's measures were placed here by a speed measured on a free machine while a load from
// outside made it 11 times slower, and the start was stopped at its wall budget. Its wall budget a start is
// BUDGET_MARGIN times its estimate there, at least BUDGET_FLOOR_S, once any chunk is priced from an earlier run; with
// none, the spec's own.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { lastTiming } from "../../packages/discover/src/timing.ts";
import type { JobSpec } from "../cmd/job.ts";
import type { Here, Machine, Speed } from "../run/machines.ts";

/** The wall budget of a start against its estimate where it runs: twice it. */
export const BUDGET_MARGIN = 2;
/** The least wall budget a start is given when its estimate comes from an earlier run, in seconds. */
export const BUDGET_FLOOR_S = 1800;

/** What a chunk is estimated at, in thread-seconds at this machine's speed, and from what. */
export type ChunkEstimate = {
  readonly id: string;
  /** May run on another machine (JobChunk `measure`). */
  readonly measure: boolean;
  readonly threadSeconds: number;
  readonly from: "timing" | "progress" | "chunk" | "flat" | "budget" | "stopped";
  readonly source: string;
};

/** A place a job may run, as priced for it. */
export type PlaceOption = {
  readonly name: string;
  readonly machine: Machine | null;
  /** Its speed a worker against this machine's (1 here). */
  readonly factor: number;
  /** Whether that speed is measured on both machines; unmeasured, it is taken as this machine's. */
  readonly measured: boolean;
  /** The workers this job would get there, beside the jobs running there. */
  readonly workers: number;
  readonly running: number;
  readonly jobs: number | null;
  readonly full: boolean;
  /** The job's estimated wall time there, in seconds. */
  readonly wallSeconds: number;
};

/** Where a job runs and with what budget, and the lines it prints before it starts. */
export type JobPlace = {
  readonly chunks: readonly ChunkEstimate[];
  readonly threadSeconds: number;
  readonly options: readonly PlaceOption[];
  readonly at: PlaceOption;
  readonly wallBudget: number;
  readonly lines: readonly string[];
};

const hours = (s: number): string => (s / 3600).toFixed(s < 360 ? 2 : 1);

/** A machine's speed a worker against this one's: this machine's measured seconds over its own; 1 when either is unmeasured. */
export function speedFactor(here: Speed | null, there: Speed | null): { readonly factor: number; readonly measured: boolean } {
  if (here === null || there === null) return { factor: 1, measured: false };
  return { factor: here.seconds / there.seconds, measured: true };
}

/** A game's earlier job chunk files of chunk `id` under `jobs` (the game's `jobs/` folder), newest first; `skip` is this job's own folder. */
export function earlierChunks(jobs: string, id: string, skip: string | null): readonly { readonly ms: number; readonly slots: number; readonly at: string; readonly machine: string; readonly file: string }[] {
  const found: { ms: number; slots: number; at: string; machine: string; file: string }[] = [];
  const walk = (dir: string, depth: number): void => {
    if (depth > 6 || !existsSync(dir) || dir === skip) return;
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      let dirLike = false;
      try {
        dirLike = statSync(p).isDirectory();
      } catch {
        continue;
      }
      if (dirLike) walk(p, depth + 1);
      else if (name === `${id}.json`) {
        try {
          const c = JSON.parse(readFileSync(p, "utf8")) as { id?: unknown; ms?: unknown; slots?: unknown; at?: unknown; machine?: unknown };
          if (c.id === id && typeof c.ms === "number" && typeof c.slots === "number" && typeof c.at === "string") found.push({ ms: c.ms, slots: c.slots, at: c.at, machine: typeof c.machine === "string" ? c.machine : "here", file: p });
        } catch {
          // not a chunk file
        }
      }
    }
  };
  walk(jobs, 0);
  return found.sort((a, b) => b.at.localeCompare(a.at));
}

/** How many times the time a stopped chunk ran its next start prices it at: each stop at least doubles its room. */
export const STOPPED_GROWTH = 2;

/** Where a job keeps the record of a chunk its start stopped at the wall budget, in its chunks folder. */
export const stoppedFile = (chunks: string, id: string): string => join(chunks, `${id}.stopped.json`);

/**
 * The time chunk `id` ran in this job's last start before the wall budget stopped it, or null. A chunk priced from an
 * earlier run of other content can cost far more now, and a tool's own timing leaves out what it plays before its pool
 * (the boss measure's whole runs): on 2026-12-19 the first game's boss measure, priced at 12 thread-seconds from the
 * game of one boss, was stopped at the budget's floor on each of three starts of its three acts, and a start given the
 * same budget again can never finish it. So the stop is recorded, and the next start prices the chunk from it.
 */
export function stoppedChunk(chunks: string | null, id: string): { readonly ms: number; readonly slots: number; readonly at: string } | null {
  if (chunks === null || !existsSync(stoppedFile(chunks, id))) return null;
  try {
    const c = JSON.parse(readFileSync(stoppedFile(chunks, id), "utf8")) as { id?: unknown; ms?: unknown; slots?: unknown; at?: unknown };
    return c.id === id && typeof c.ms === "number" && typeof c.slots === "number" && typeof c.at === "string" ? { ms: c.ms, slots: c.slots, at: c.at } : null;
  } catch {
    return null;
  }
}

/** The lab tools that play on a budget and print what a start would spend with `--estimate` (harness unit IB, item 4). */
export const BUDGETED_LABS: ReadonlySet<string> = new Set(["census", "growth", "player-cause"]);

/**
 * What a budgeted tool's chunk would spend if started now, in thread-seconds, as its own bin says (`--estimate`: its
 * budget less what earlier starts spent on this content, engine and players, or less where its cache holds most of the
 * full sample), run in `cwd`, the folder the job runs its chunks in, whose code makes the key the spend is kept under;
 * or null where the bin says nothing.
 */
export function budgetedEstimate(cmd: readonly string[], cwd: string): { readonly threadSeconds: number; readonly source: string } | null {
  const argv = [...cmd.slice(1).map((a) => a.replace("{workers}", "1").replace("{out}", "/dev/null")), "--estimate"];
  const r = spawnSync(process.execPath, argv, { cwd, encoding: "utf8", timeout: 600_000 });
  if (r.status !== 0) return null;
  try {
    const e = JSON.parse(r.stdout.trim().split("\n").at(-1) ?? "null") as { readonly threadSeconds?: unknown; readonly source?: unknown } | null;
    return e !== null && typeof e.threadSeconds === "number" && typeof e.source === "string" ? { threadSeconds: e.threadSeconds, source: e.source } : null;
  } catch {
    return null;
  }
}

/**
 * Each chunk's estimate for `game`, its lab folder and earlier jobs read from `runs` (null: none read, every chunk at
 * the spec's flat figure). `speedOf` gives a named machine's speed a worker against this one's. `cwd`, the folder the
 * job runs its chunks in: a budgeted tool's chunk there is priced at the least of its bin's estimate and its last
 * finished run (a budget is a ceiling: a small game's whole measure may cost less); null asks no bin.
 */
export function estimateChunks(spec: JobSpec, game: string, runs: string | null, ownChunks: string | null, speedOf: (machine: string) => { readonly factor: number; readonly measured: boolean }, cwd: string | null = null): readonly ChunkEstimate[] {
  const flat = (c: JobSpec["chunks"][number]): ChunkEstimate => ({ id: c.id, measure: c.measure === true, threadSeconds: spec.chunkThreadSeconds, from: "flat", source: `no earlier run: the job's flat ${Math.round(spec.chunkThreadSeconds)} thread-seconds` });
  const scaled = (machine: string): { readonly k: number; readonly said: string } => {
    if (machine === "here") return { k: 1, said: "" };
    const s = speedOf(machine);
    return { k: s.factor, said: s.measured ? `, made this machine's by ${machine}'s speed (${s.factor.toFixed(2)} of this one's a worker)` : `, ${machine}'s speed not measured: taken as this machine's` };
  };
  // A chunk this job's last start stopped at the wall budget costs more than it was given, whatever an earlier run says.
  const floored = (e: ChunkEstimate): ChunkEstimate => {
    const st = stoppedChunk(ownChunks, e.id);
    const least = st === null ? 0 : STOPPED_GROWTH * (st.ms / 1000) * st.slots;
    return st === null || e.threadSeconds >= least ? e : { ...e, threadSeconds: least, from: "stopped", source: `its last start ran ${Math.round(st.ms / 1000)} s on ${st.slots} worker${st.slots === 1 ? "" : "s"} and was stopped at the wall budget (${st.at.slice(0, 16)}Z): priced at ${STOPPED_GROWTH} times that, not ${hours(e.threadSeconds)} thread-hours ${e.source}` };
  };
  return spec.chunks.map((c) => floored(priceOf(c)));
  function priceOf(c: JobSpec["chunks"][number]): ChunkEstimate {
    if (runs === null) return flat(c);
    if (c.lab !== undefined) {
      const t = lastTiming(join(runs, game, "lab"), c.lab);
      const last: ChunkEstimate | null = t === null ? null : { id: c.id, measure: c.measure === true, threadSeconds: t.timing.perChunk.mean * t.timing.chunks.total * scaled(t.timing.machine).k, from: t.from, source: `from ${t.source}${scaled(t.timing.machine).said}; priced as if no chunk is answered from its cache` };
      const b = cwd !== null && BUDGETED_LABS.has(c.lab) ? budgetedEstimate(c.cmd ?? spec.cmd ?? [], cwd) : null;
      if (b !== null && (last === null || b.threadSeconds < last.threadSeconds)) return { id: c.id, measure: c.measure === true, threadSeconds: b.threadSeconds, from: "budget", source: `${b.source} (its tool asked with --estimate)` };
      // A tool's timing counts its pool's chunks alone. What it plays before its pool (the boss measure's whole runs,
      // 29 of its 37 minutes for the first game's three acts on 2026-12-19) is in the time its chunk took in a job,
      // so the chunk is priced at the larger of the two.
      const whole = earlierChunks(join(runs, game, "jobs"), c.id, ownChunks)[0];
      const wholeSeconds = whole === undefined ? 0 : (whole.ms / 1000) * whole.slots * scaled(whole.machine).k;
      if (last !== null && whole !== undefined && wholeSeconds > last.threadSeconds)
        return { id: c.id, measure: c.measure === true, threadSeconds: wholeSeconds, from: "chunk", source: `from its own run in a job of ${whole.at.slice(0, 10)} (${Math.round(whole.ms / 1000)} s on ${whole.slots} worker${whole.slots === 1 ? "" : "s"}, ${whole.machine})${scaled(whole.machine).said}: more than its tool's timing counts (${hours(last.threadSeconds)} thread-hours ${last.source.replace(/; priced as if.*$/, "")})` };
      if (last !== null) return last;
    }
    const prior = earlierChunks(join(runs, game, "jobs"), c.id, ownChunks)[0];
    if (prior !== undefined) {
      const { k, said } = scaled(prior.machine);
      return { id: c.id, measure: c.measure === true, threadSeconds: (prior.ms / 1000) * prior.slots * k, from: "chunk", source: `from its own run of ${prior.at.slice(0, 10)} (${Math.round(prior.ms / 1000)} s on ${prior.slots} worker${prior.slots === 1 ? "" : "s"}, ${prior.machine})${said}` };
    }
    return flat(c);
  }
}

/** The workers a job asking `want` gets on a place of `slots` beside `running` other jobs: an even share, at least one. */
export const shareOf = (want: number, slots: number, running: number): number => Math.max(1, Math.min(want, Math.floor(slots / (running + 1))));

/**
 * Where the job runs: each place priced, the one that would finish first chosen, and here when that one runs its most
 * jobs at once already. `hereSlots` is this machine's worker slots, `running` the jobs running at each place now.
 * `hereSlow` is how many times slower than free this machine plays now for a load from outside the harness (the
 * bench's reading; 1 when not read): the estimates are at its free speed, and what runs here now takes that much longer.
 */
export function placeJob(spec: JobSpec, chunks: readonly ChunkEstimate[], here: Here, away: readonly Machine[], hereSlots: number, running: (place: string) => number, hereSlow = 1): JobPlace {
  const anyAway = chunks.some((c) => c.measure);
  const hereRunning = running("here");
  const hereWorkers = shareOf(spec.workers, hereSlots, hereRunning);
  const slow = Math.max(1, hereSlow);
  const hereWall = chunks.reduce((a, c) => a + (slow * c.threadSeconds) / hereWorkers, 0);
  const option = (name: string, machine: Machine | null, factor: number, measured: boolean, workers: number, runningThere: number, jobs: number | null, wallSeconds: number): PlaceOption => ({ name, machine, factor, measured, workers, running: runningThere, jobs, full: jobs !== null && runningThere >= jobs, wallSeconds });
  const options: PlaceOption[] = [option("here", null, 1, true, hereWorkers, hereRunning, here.jobs, hereWall)];
  if (anyAway)
    for (const m of away) {
      const { factor, measured } = speedFactor(here.speed, m.speed);
      const r = running(m.name);
      const w = shareOf(spec.workers, m.workers, r);
      // A chunk that may not leave this machine runs here whichever machine takes the rest.
      const wall = chunks.reduce((a, c) => a + (c.measure ? c.threadSeconds / (factor * w) : (slow * c.threadSeconds) / hereWorkers), 0);
      options.push(option(m.name, m, factor, measured, w, r, m.jobs, wall));
    }
  const first = [...options].sort((a, b) => a.wallSeconds - b.wallSeconds)[0]!;
  const at = first.full && first.name !== "here" ? options[0]! : first;
  const threadSeconds = chunks.reduce((a, c) => a + c.threadSeconds, 0);
  const priced = chunks.some((c) => c.from !== "flat");
  const wallBudget = priced ? Math.max(BUDGET_FLOOR_S, BUDGET_MARGIN * at.wallSeconds) : spec.wallBudget;
  const said = (o: PlaceOption): string =>
    `${o.name} about ${hours(o.wallSeconds)} h (${o.workers} worker${o.workers === 1 ? "" : "s"}${o.name === "here" ? (slow > 1 ? `, ${slow.toFixed(1)} times slower than free now by the bench` : "") : `, ${o.measured ? `${o.factor.toFixed(2)} of this machine's speed a worker` : "its speed not measured: taken as this machine's"}`}; ${o.running} other job${o.running === 1 ? "" : "s"} there${o.jobs === null ? "" : `, ${o.jobs} at most`})`;
  const why = first !== at ? `: ${first.name} would finish first, but runs ${first.running} of its ${first.jobs} jobs at once already, so the job runs here` : options.length === 1 ? "" : `: ${at.name} would finish first`;
  const lines = [
    `  estimate: ${hours(threadSeconds)} thread-hours at this machine's speed${priced ? "" : " (no chunk has an earlier run)"}`,
    ...chunks.map((c) => `    ${c.id}: ${hours(c.threadSeconds)} thread-hours, ${c.source}`),
    `  where: ${options.map(said).join("; ")}${why}`,
    `  wall budget ${hours(wallBudget)} h a start${priced ? ` (${BUDGET_MARGIN} times the estimate ${at.name === "here" ? "here" : `on ${at.name}`}, at least ${hours(BUDGET_FLOOR_S)} h)` : " (the job's own: no chunk has an earlier run)"}`,
  ];
  return { chunks, threadSeconds, options, at, wallBudget, lines };
}
