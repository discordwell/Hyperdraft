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
// A chunk read from a cache counts with the time it took when it was played.

import { mkdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/** Chunks finished before a fence is drawn at all, and before it is drawn at its own width and can stop a chunk. */
export const FENCE_LEAST = 3;
export const FENCE_FULL = 10;
/** The harder bound's floor, in multiples of the finished chunks' upper quartile: twice the ten times an honest chunk may take. */
export const STOP_TIMES_Q3 = 20;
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

/** The fence over finished chunks' times in seconds, or why there is none. */
export function fenceOf(times: readonly number[]): { readonly fence: Fence | null; readonly why: string | null } {
  if (times.length < FENCE_LEAST) return { fence: null, why: `${times.length} of the ${FENCE_LEAST} finished chunks a fence needs` };
  const sorted = [...times].sort((a, b) => a - b);
  const q1 = quantile(sorted, 0.25);
  const q3 = quantile(sorted, 0.75);
  const iqr = q3 - q1;
  const full = times.length >= FENCE_FULL;
  const wide = full ? 1 : 2;
  const slowest = sorted[sorted.length - 1]!;
  return {
    fence: { basis: times.length, q1, q3, iqr, stuck: Math.max(q3 + 3 * wide * iqr, 3 * wide * q3), stop: full ? Math.max(q3 + 10 * iqr, STOP_TIMES_Q3 * q3, 3 * slowest) : null },
    why: full ? null : `${times.length} of the ${FENCE_FULL} finished chunks a stop needs: the fence is drawn twice as wide and stops nothing`,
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

export type ProgressOptions = {
  /** The file, or null to keep the reading in memory only (a test, a tool with no --out). */
  readonly file: string | null;
  readonly tool: string;
  readonly game: string;
  readonly heartbeatMs?: number;
  readonly now?: () => number;
};

/** One measure's progress, written as it goes. */
export class ProgressFile {
  private readonly o: ProgressOptions;
  private readonly now: () => number;
  private readonly startedAt: number;
  private total = 0;
  private done = 0;
  private cached = 0;
  private readonly times: number[] = [];
  private readonly running = new Map<number, ChunkInfo & { readonly at: number }>();
  private next = 0;
  private stopped: Progress["stopped"] = null;
  private state: Progress["state"] = "running";
  private error: string | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly heartbeatMs: number;
  /** Called once for a running chunk past the harder bound: the pool playing it ends its thread there. */
  onStop: ((id: number, chunk: ChunkSeen) => void) | null = null;

  constructor(o: ProgressOptions) {
    this.o = o;
    this.now = o.now ?? Date.now;
    this.startedAt = this.now();
    this.heartbeatMs = o.heartbeatMs ?? HEARTBEAT_MS;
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

  /** A chunk read from a cache: done, at the time it took when it was played (0 when not recorded: not timed). */
  fromCache(seconds: number): void {
    this.done++;
    this.cached++;
    if (seconds > 0) this.times.push(seconds);
    this.write();
  }

  start(c: ChunkInfo): number {
    const id = this.next++;
    this.running.set(id, { ...c, at: this.now() });
    this.write();
    return id;
  }

  end(id: number, seconds: number): void {
    if (!this.running.delete(id)) return;
    this.done++;
    this.times.push(seconds);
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
    const q3 = fenceOf(this.times).fence?.q3 ?? Infinity;
    this.timer = setTimeout(() => this.beat(), Math.max(BEAT_LEAST_MS, Math.min(this.heartbeatMs, (q3 * 1000) / 2)));
    this.timer.unref();
  }

  /** Reads the fence against the running chunks, stops any past the harder bound, writes the file and arms the next beat. */
  beat(): Progress {
    const p = this.read();
    const stop = p.fence?.stop ?? null;
    if (this.state === "running" && stop !== null) {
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
  }

  read(): Progress {
    const now = this.now();
    const { fence, why } = fenceOf(this.times);
    const running = [...this.running.values()].sort((a, b) => a.at - b.at);
    const age = (c: { readonly at: number }) => (now - c.at) / 1000;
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
      stuck: fence === null ? [] : running.filter((c) => age(c) > fence.stuck).map((c) => ({ key: c.key, arm: c.arm, seeds: c.seeds, seconds: age(c), replay: c.replay })),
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
