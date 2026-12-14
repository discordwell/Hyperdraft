// Where a measure is while it runs (harness unit HW-b, gap 2): a lab tool's pool writes a progress file the runner reads
// (`pnpm yard status`, STATUS.md, `pnpm yard wait`), and names a chunk far past its fellows as stuck, with the command
// that plays it alone. On 2026-12-13 the second game's growth measure had 199 of 200 chunks done and its last sat more
// than five hours in one decision of the measuring player, printing nothing, and its gate stood nine hours.
//
// The file (version 1, agreed with builder A in yard/notes/harness-HW-{a,b}.notes.md): `--progress <file>`, else the
// tool's `--out` with `.json` replaced by `.progress.json`. Rewritten whole (a temporary file, then rename) when a chunk
// starts and ends and every HEARTBEAT_MS while the tool lives.
//
// The stuck rule is a fence over the finished chunks' own times, never a fixed number of minutes: Tukey's far-out fence,
// Q3 + 3 IQR, and no less than three times Q3, so a measure whose chunks all take about one time does not call a chunk
// stuck for being a little slow (its IQR near 0). Past the harder bound, Q3 + 10 IQR, no less than twenty times Q3 and no
// less than three times the slowest chunk that did finish (a shared machine's load can slow one chunk tenfold where
// chunks take a tenth of a second: 20 chunks of the stub fixture, Q3 0.11 s), the pool ends that chunk's thread and the
// tool ends with the chunk as its fault. Twenty, not ten: an honest chunk ten times its fellows ends (the HW check,
// 2026-12-13: at ten times Q3 such a chunk ran 7.40 s past a bound of 7.12 s, and lived only because the next beat came
// after it ended). With fewer than FENCE_FULL chunks done
// the fence is drawn twice as wide and stops nothing; with fewer than FENCE_LEAST, none is drawn, and the file says so.
//
// The fence is drawn over chunks this process played whole, never over chunks answered from a cache, nor over a chunk
// that played only the part of its job the cache lacked (harness unit HX-b; ask T5-fence-from-cache). On 2026-12-13 the
// third game's T5 job drew it over 1,652 finished chunks of a hundredth of a second to a tenth (Q3 0.08 s), named a
// healthy one-second chunk stuck and set the stop at 5 s, and `pnpm yard wait` woke the session on it every time: a
// chunk read from the cache or played in part does less work than a chunk played whole, so it is no fellow of one. And
// a fence over chunks that short is the machine's scheduling, not the measure's: no chunk is named stuck before it has
// run STUCK_LEAST_S, nor stopped before STOP_LEAST_S, however short its fellows are. With too few chunks played for a
// fence that stops (a measure continued from a warm cache), a chunk is named stuck past UNFENCED_S at the latest, and
// stopped past UNFENCED_STOP_S (the HX check: before, it was never stopped, and a hang held its gate's job until the
// job's own budget ran out).

import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/** Chunks finished before a fence is drawn at all, and before it is drawn at its own width and can stop a chunk. */
export const FENCE_LEAST = 3;
export const FENCE_FULL = 10;
/** The harder bound's floor, in multiples of the finished chunks' upper quartile: twice the ten times an honest chunk may take. */
export const STOP_TIMES_Q3 = 20;
/**
 * Seconds a chunk runs before it can be named stuck, and before it can be stopped, whatever its fellows took: a pause
 * shorter than these is a loaded machine's (the Mac stood at a load of 20 to 150 that day), and a hang costs at most
 * this long against the five hours it cost before. The stop's is the longer: a measure stopped in error costs its gate.
 */
export const STUCK_LEAST_S = 60;
export const STOP_LEAST_S = 600;
/** With no fence (too few chunks played), the age past which a running chunk is named stuck. */
export const UNFENCED_S = 3600;
/** With no fence that stops (fewer than FENCE_FULL chunks played), the age past which a running chunk is stopped. */
export const UNFENCED_STOP_S = 3 * UNFENCED_S;
/**
 * How often, at most, the file is rewritten while nothing starts or ends, and the fence read; sooner (half the upper
 * quartile of the chunks' times, at least BEAT_LEAST_MS) where chunks are short, so a stuck chunk is named in time.
 */
export const HEARTBEAT_MS = 30_000;
export const BEAT_LEAST_MS = 500;

/** A chunk as the file names it: its key, the arm it plays, its first and last seed, and the command that plays it alone. */
export type ChunkInfo = { readonly key: string; readonly arm: string; readonly seeds: readonly [number, number]; readonly replay: string };

export type Fence = { readonly basis: number; readonly q1: number; readonly q3: number; readonly iqr: number; readonly stuck: number; readonly stop: number | null };

export type ChunkSeen = { readonly key: string; readonly arm: string; readonly seeds: readonly [number, number]; readonly seconds: number; readonly replay: string };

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
  /** Oldest first, each with the seconds it has run. */
  readonly running: readonly (Omit<ChunkSeen, "replay"> & { readonly started: string })[];
  readonly fence: Fence | null;
  readonly fenceWhy: string | null;
  readonly stuck: readonly ChunkSeen[];
  readonly stopped: (ChunkSeen & { readonly fault: "lab.chunk-stuck" }) | null;
  readonly error: string | null;
};

/** The quartile `q` (0 to 1) of sorted numbers, by linear interpolation. */
function quantile(sorted: readonly number[], q: number): number {
  const at = (sorted.length - 1) * q;
  const lo = Math.floor(at);
  const hi = Math.ceil(at);
  return sorted[lo]! + (sorted[hi]! - sorted[lo]!) * (at - lo);
}

/** The least ages a fence names and stops at (STUCK_LEAST_S, STOP_LEAST_S); a test of the fence's own rule sets them lower. */
export type FenceLeast = { readonly stuck: number; readonly stop: number };
export const FENCE_LEAST_S: FenceLeast = { stuck: STUCK_LEAST_S, stop: STOP_LEAST_S };

/** The fence over the times in seconds of chunks played whole, or why there is none. */
export function fenceOf(times: readonly number[], least: FenceLeast = FENCE_LEAST_S): { readonly fence: Fence | null; readonly why: string | null } {
  if (times.length < FENCE_LEAST) return { fence: null, why: `${times.length} of the ${FENCE_LEAST} chunks played whole a fence needs: a chunk is named stuck only past ${UNFENCED_S / 60} min, and stopped past ${UNFENCED_STOP_S / 60} min` };
  const sorted = [...times].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const full = times.length >= FENCE_FULL;
  const wide = full ? 1 : 2;
  const slowest = sorted[sorted.length - 1]!;
  return {
    fence: {
      basis: times.length,
      q1,
      q3,
      iqr,
      stuck: Math.max(q3 + 3 * wide * iqr, 3 * wide * q3, least.stuck),
      stop: full ? Math.max(q3 + 10 * iqr, STOP_TIMES_Q3 * q3, 3 * slowest, least.stop) : null,
    },
    why: full ? null : `${times.length} of the ${FENCE_FULL} chunks played whole a stop needs: the fence is drawn twice as wide and stops a chunk only past ${UNFENCED_STOP_S / 60} min`,
  };
}

/** A chunk ended past the harder bound: the tool's fault, by the chunk it names. */
export class ChunkStuck extends Error {
  readonly chunk: ChunkSeen;
  constructor(chunk: ChunkSeen) {
    super(`lab.chunk-stuck: chunk ${chunk.key} (${chunk.arm}, ${chunk.seeds[0] === chunk.seeds[1] ? `seed ${chunk.seeds[0]}` : `seeds ${chunk.seeds[0]} to ${chunk.seeds[1]}`}) ran ${Math.round(chunk.seconds)} s, past the bound its fellows set; play it alone: ${chunk.replay}`);
    this.chunk = chunk;
  }
}

/**
 * What a finished measure took (harness unit HY-b, gap 1b): written beside its progress file as `<base>.timing.json`
 * when the tool ends done having played a chunk whole, and committed with the lab's results, so the next job of the same
 * tool for the same game is priced by it rather than by one flat figure (block world's gate said 0.9 h of wall time where
 * its first chunk alone ran 85 minutes). `machine` is where the chunks ran (the tool's YARD_MACHINE, absent: here), so a
 * reader scales the times by that machine's speed; the chunk times are the same reading wherever they ran.
 */
export type Timing = {
  readonly version: 1;
  readonly tool: string;
  readonly game: string;
  /** When the tool ended. */
  readonly at: string;
  readonly machine: string;
  /** The worker threads the tool ran on, or null where it did not say. */
  readonly workers: number | null;
  readonly wallSeconds: number;
  /** `played` chunks played whole (the times below), `partial` played only what a cache lacked, `cached` answered whole. */
  readonly chunks: { readonly total: number; readonly played: number; readonly partial: number; readonly cached: number };
  /** The seconds of the chunks played whole, summed. */
  readonly threadSeconds: number;
  readonly perChunk: { readonly mean: number; readonly q1: number; readonly median: number; readonly q3: number; readonly max: number };
};

/** The timing file beside a progress file: `x.progress.json` -> `x.timing.json`. */
export function timingPath(progress: string): string {
  return progress.endsWith(".progress.json") ? `${progress.slice(0, -".progress.json".length)}.timing.json` : `${progress}.timing.json`;
}

/** The machine a tool runs on, as its timing names it: YARD_MACHINE (a machines file's name), or here. */
export function machineHere(): string {
  const m = process.env["YARD_MACHINE"];
  return m === undefined || m === "" ? "here" : m;
}

export type ProgressOptions = {
  /** The file, or null to keep the reading in memory only (a test, a tool with no --out). */
  readonly file: string | null;
  readonly tool: string;
  readonly game: string;
  /** The worker threads the tool runs on, for its timing. */
  readonly workers?: number;
  readonly heartbeatMs?: number;
  readonly now?: () => number;
  /** The least ages the fence names and stops at; FENCE_LEAST_S unless a test of the fence's own rule sets them. */
  readonly least?: FenceLeast;
};

/** One measure's progress, written as it goes. */
export class ProgressFile {
  private readonly o: ProgressOptions;
  private readonly now: () => number;
  private readonly startedAt: number;
  private total = 0;
  private done = 0;
  private cached = 0;
  /** Chunks that played only part of their job (the rest from a cache): done, untimed. */
  private partial = 0;
  /** The times of chunks this process played whole: the fence's basis. */
  private readonly times: number[] = [];
  private readonly running = new Map<number, ChunkInfo & { readonly at: number }>();
  private next = 0;
  private stopped: Progress["stopped"] = null;
  private state: Progress["state"] = "running";
  private error: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly heartbeatMs: number;
  private readonly least: FenceLeast;
  /** Called once for a running chunk past the harder bound: the pool playing it ends its thread there. */
  onStop: ((id: number, chunk: ChunkSeen) => void) | null = null;

  constructor(o: ProgressOptions) {
    this.o = o;
    this.now = o.now ?? Date.now;
    this.startedAt = this.now();
    this.heartbeatMs = o.heartbeatMs ?? HEARTBEAT_MS;
    this.least = o.least ?? FENCE_LEAST_S;
    this.write();
    this.arm();
  }

  /** The file it writes, or null. */
  get path(): string | null {
    return this.o.file;
  }

  /** Chunks the measure will play or read, added as the tool asks for them. */
  plan(n: number): void {
    this.total += n;
    this.write();
  }

  /** A chunk answered from a cache: done, and untimed (it did none of the work a played chunk does). */
  fromCache(): void {
    this.done++;
    this.cached++;
    this.write();
  }

  start(c: ChunkInfo): number {
    const id = this.next++;
    this.running.set(id, { ...c, at: this.now() });
    this.write();
    return id;
  }

  /** A chunk ended after `seconds`; `whole` false when it played only the part of its job a cache lacked (no fellow). */
  end(id: number, seconds: number, whole = true): void {
    if (!this.running.delete(id)) return;
    this.done++;
    if (whole) this.times.push(seconds);
    else this.partial++;
    this.beat();
  }

  /** A chunk that will not end (its thread ended for it): off the running list, not done. */
  drop(id: number): void {
    this.running.delete(id);
  }

  /** The next heartbeat: HEARTBEAT_MS, or half the chunks' upper quartile where that is sooner. */
  private arm(): void {
    if (this.heartbeatMs === 0 || this.state !== "running") return;
    if (this.timer !== null) clearTimeout(this.timer);
    const q3 = fenceOf(this.times, this.least).fence?.q3 ?? Infinity;
    this.timer = setTimeout(() => this.beat(), Math.max(BEAT_LEAST_MS, Math.min(this.heartbeatMs, (q3 * 1000) / 2)));
    this.timer.unref();
  }

  /** Reads the fence against the running chunks, stops any past the harder bound, writes the file and arms the next beat. */
  beat(): Progress {
    const p = this.read();
    const stop = p.fence?.stop ?? UNFENCED_STOP_S;
    if (this.state === "running") {
      for (const [id, c] of this.running) {
        const seconds = (this.now() - c.at) / 1000;
        if (seconds <= stop || this.stopped !== null) continue;
        this.stopped = { fault: "lab.chunk-stuck", key: c.key, arm: c.arm, seeds: c.seeds, seconds, replay: c.replay };
        this.state = "stopped";
        this.onStop?.(id, this.stopped);
      }
    }
    const written = this.write();
    this.arm();
    return written;
  }

  /** The tool's end: done, or failed with what it threw (a chunk stopped stays "stopped"). */
  close(error?: unknown): void {
    if (this.state === "running") {
      this.state = error === undefined ? "done" : "failed";
      if (error !== undefined) this.error = error instanceof Error ? error.message : String(error);
    }
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.write();
    if (this.state === "done") this.writeTiming();
  }

  /** What the run took, or null where it played no chunk whole (a cache's answer prices nothing). */
  timing(): Timing | null {
    if (this.times.length === 0) return null;
    const sorted = [...this.times].sort((a, b) => a - b);
    const sum = sorted.reduce((a, b) => a + b, 0);
    const now = this.now();
    return {
      version: 1,
      tool: this.o.tool,
      game: this.o.game,
      at: new Date(now).toISOString(),
      machine: machineHere(),
      workers: this.o.workers ?? null,
      wallSeconds: (now - this.startedAt) / 1000,
      chunks: { total: this.total, played: sorted.length, partial: this.partial, cached: this.cached },
      threadSeconds: sum,
      perChunk: { mean: sum / sorted.length, q1: quantile(sorted, 0.25), median: quantile(sorted, 0.5), q3: quantile(sorted, 0.75), max: sorted[sorted.length - 1]! },
    };
  }

  /** The timing file, written whole; an earlier run's stays where this one played nothing whole. */
  private writeTiming(): void {
    const t = this.timing();
    if (t === null || this.o.file === null) return;
    const file = timingPath(this.o.file);
    const tmp = `${file}.${process.pid}.tmp`;
    try {
      writeFileSync(tmp, `${JSON.stringify(t, null, 1)}\n`);
      renameSync(tmp, file);
    } catch {
      rmSync(tmp, { force: true });
    }
  }

  read(): Progress {
    const now = this.now();
    const { fence, why: bare } = fenceOf(this.times, this.least);
    const untimed = this.cached + this.partial;
    const why = bare === null || untimed === 0 ? bare : `${bare} (${untimed} done from the cache${this.partial > 0 ? `, ${this.partial} of them in part` : ""}, untimed)`;
    const running = [...this.running.values()].sort((a, b) => a.at - b.at);
    const age = (c: { readonly at: number }) => (now - c.at) / 1000;
    const stuckPast = fence?.stuck ?? UNFENCED_S;
    return {
      version: 1,
      tool: this.o.tool,
      game: this.o.game,
      pid: process.pid,
      started: new Date(this.startedAt).toISOString(),
      updated: new Date(now).toISOString(),
      state: this.state,
      total: this.total,
      done: this.done,
      cached: this.cached,
      running: running.map((c) => ({ key: c.key, arm: c.arm, seeds: c.seeds, started: new Date(c.at).toISOString(), seconds: age(c) })),
      fence,
      fenceWhy: why,
      stuck: running.filter((c) => age(c) > stuckPast).map((c) => ({ key: c.key, arm: c.arm, seeds: c.seeds, seconds: age(c), replay: c.replay })),
      stopped: this.stopped,
      error: this.error,
    };
  }

  private write(): Progress {
    const p = this.read();
    const file = this.o.file;
    if (file !== null) {
      mkdirSync(dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      try {
        writeFileSync(tmp, `${JSON.stringify(p, null, 1)}\n`);
        renameSync(tmp, file);
      } catch {
        rmSync(tmp, { force: true });
      }
    }
    return p;
  }
}

/** The progress file a tool writes: `--progress` when given, else its `--out` with `.json` made `.progress.json`, else none. */
export function progressPath(progress: string | undefined, out: string | undefined): string | null {
  if (progress !== undefined) return progress;
  if (out === undefined) return null;
  return out.endsWith(".json") ? `${out.slice(0, -".json".length)}.progress.json` : `${out}.progress.json`;
}

/** The yard/ folder, which a replay command runs from. */
const YARD = fileURLToPath(new URL("../../..", import.meta.url));

/** The folder a progress file keeps its started chunks' jobs in, for a replay. */
export const chunksDir = (progress: string): string => `${progress.replace(/\.progress\.json$|\.json$/, "")}.chunks`;

/** Which pool a kept job is for: discover's (its job kinds) or the sim's. */
export type KeptChunk = { readonly pool: "discover" | "sim"; readonly job: { readonly kind: string; readonly input: unknown } };

/**
 * Keeps a started chunk's job beside the progress file, and the command, run from yard/, that plays it alone
 * (`node packages/discover/bin/chunks.ts one <file>`). With no progress file, nothing is kept.
 */
export function keepChunk(progress: string | null, chunk: KeptChunk): { readonly file: string | null; readonly replay: string } {
  if (progress === null) return { file: null, replay: "(no progress file: the chunk's job was not kept)" };
  const dir = chunksDir(progress);
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.json`);
  writeFileSync(file, `${JSON.stringify(chunk)}\n`);
  return { file, replay: `node packages/discover/bin/chunks.ts one ${relative(YARD, file)}` };
}

/** A job input's chunk name: the arm it plays and its first and last seed, where the input says them. */
export function chunkNamed(kind: string, input: unknown): { readonly arm: string; readonly seeds: readonly [number, number] } {
  const x = (input ?? {}) as { readonly seeds?: readonly number[]; readonly seed?: number; readonly arm?: { readonly id?: string } | string; readonly pilot?: { readonly id?: string; readonly name?: string }; readonly fight?: number; readonly shuffle?: number };
  const seeds = x.seeds ?? (x.seed !== undefined ? [x.seed] : x.fight !== undefined ? [x.fight, x.shuffle ?? 0] : []);
  const arm = typeof x.arm === "string" ? x.arm : (x.arm?.id ?? x.pilot?.id ?? x.pilot?.name ?? kind);
  return { arm, seeds: [seeds[0] ?? 0, seeds.at(-1) ?? 0] };
}
