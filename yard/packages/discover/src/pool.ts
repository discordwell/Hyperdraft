// A worker pool on node:worker_threads. One pool lives for a whole discovery, so its threads keep their games and bots.
// The machine is shared: the default is 4 workers and the tool never starts more than it is given. Each thread holds a
// slot of the machine's worker lock (packages/lock): threads start as slots are granted, and one ends when another job
// waits for its share.
//
// Given a progress file (sim progress.ts; harness unit HW-b, gap 2), each job is a chunk: the file says how many are
// done of how many and which run, each started chunk's job is kept beside it so one command plays it alone, and a chunk
// far past its fellows is named stuck; past the harder bound its thread is ended and its job fails with ChunkStuck, the
// tool's fault.

import { rmSync } from "node:fs";
import { Worker } from "node:worker_threads";
import type { FenceLeast } from "@yard/sim";
import { ChunkStuck, ProgressFile, chunkNamed, chunksDir, keepChunk } from "@yard/sim";
import { lease } from "../../lock/src/index.ts";
import type { Lease } from "../../lock/src/index.ts";
import type { DiskCache } from "./cache.ts";
import { CACHE_VERSION, DiskCache as Cache } from "./cache.ts";
import type { Job, JobKind, JobMap } from "./jobs.ts";
import { runJob } from "./jobs.ts";
import { fightSeed } from "./lab.ts";
import type { Build, Fight, FightOut, LabJob } from "./types.ts";

type Reply = { readonly index: number; readonly ok: true; readonly result: unknown; readonly ms: number } | { readonly index: number; readonly ok: false; readonly error: string };

export const DEFAULT_WORKERS = 4;

/** What a pool's progress file is: its path (or null to read it in memory), the tool's name and the game's. */
export type PoolProgress = { readonly file: string | null; readonly tool: string; readonly game: string; readonly least?: FenceLeast };

/** `part`: the job plays only what a cache lacked of a chunk, so its time is no fellow of a chunk played whole. */
type Item = { job: Job; resolve: (r: { result: unknown; ms: number }) => void; reject: (e: Error) => void; chunk?: number; file?: string; part?: boolean };

export class Pool {
  private readonly threads: Worker[] = [];
  private readonly idle: Worker[] = [];
  private readonly queue: Item[] = [];
  private readonly waiting = new Map<Worker, Item>();
  /** The progress file, when the tool gives one. */
  readonly progress: ProgressFile | null;
  private readonly progressFile: string | null;
  /** Chunks started, for their keys. */
  private started = 0;
  /** Thread-seconds spent in jobs, by kind. */
  readonly spent: Record<string, number> = {};
  /** Lab fights played, and lab fights read from the disk cache instead. */
  fights = 0;
  cached = 0;
  /** Thread-seconds the results read from disk took when they were first played. */
  cachedSeconds = 0;
  readonly workers: number;
  private readonly cache: DiskCache | null;
  private readonly salt: string;
  private readonly slots: Lease | null;
  /** Threads told to end that have not yet: each still holds its slot. */
  private ending = 0;
  /**
   * What a lab fight rests on, in place of a salt's whole content (changed-only measures, standing.ts): the strength
   * measures key each fight by the cards its deck holds and its case, so after a fix round a fight whose cards and case
   * are unchanged is read from the cache and only the changed ones are played. Null: the salt names the content.
   */
  fightContent: ((build: Build, fight: Fight) => string) | null = null;
  /**
   * What any other job rests on beside its input, in place of the salt's whole content (harness unit IB): the chunks
   * of whole runs by arm key each arm's runs by the content that arm plays (breadth.ts `chunkContent`), so a fix round
   * that retunes one card leaves every other arm's chunks read. Null: the salt names the content.
   */
  jobContent: ((kind: JobKind, input: unknown) => string) | null = null;
  /** Told the thread-milliseconds of every job played (not read from the cache): a measure's budget (breadth.ts). */
  onPlayed: ((kind: JobKind, ms: number) => void) | null = null;

  /**
   * `workers` 0 runs every job on this thread (tests). With a cache, a result already on disk is not played again; `salt`
   * names the game's content. With `progress`, the pool writes where it is (sim progress.ts).
   */
  constructor(workers = DEFAULT_WORKERS, cache: DiskCache | null = null, salt = "", progress: PoolProgress | null = null) {
    this.workers = workers;
    this.cache = cache;
    this.salt = `${CACHE_VERSION}|${salt}`;
    this.progressFile = progress?.file ?? null;
    this.progress = progress === null ? null : new ProgressFile({ ...progress, workers });
    if (this.progress !== null) this.progress.onStop = (id) => this.stopChunk(id);
    this.slots =
      workers === 0
        ? null
        : lease(workers, {
            what: "lab",
            onGrant: (added) => {
              for (let i = 0; i < added; i++) this.start();
              this.pump();
            },
            onExcess: (excess) => {
              while (excess > this.ending && this.idle.length > 0) this.retire(this.idle.pop()!);
            },
          });
  }

  private start(): void {
    const w = new Worker(new URL("./worker.ts", import.meta.url));
    w.on("message", (reply: Reply) => {
      const p = this.waiting.get(w);
      this.waiting.delete(w);
      if (p !== undefined) {
        this.chunkEnded(p, reply.ok ? reply.ms : null);
        if (reply.ok) {
          this.count(p.job, reply.result, reply.ms);
          p.resolve({ result: reply.result, ms: reply.ms });
        } else p.reject(new Error(reply.error));
      }
      if (this.slots!.excess > this.ending) this.retire(w);
      else this.idle.push(w);
      this.pump();
    });
    w.on("error", (e) => {
      const p = this.waiting.get(w);
      this.waiting.delete(w);
      p?.reject(e instanceof Error ? e : new Error(String(e)));
    });
    this.threads.push(w);
    this.idle.push(w);
  }

  /** Ends an idle thread, and gives its slot back once it has: another job waits for its share. */
  private retire(w: Worker): void {
    this.ending++;
    void w.terminate().then(() => {
      this.threads.splice(this.threads.indexOf(w), 1);
      this.ending--;
      this.slots!.give(1);
    });
  }

  private pump(): void {
    while (this.idle.length > 0 && this.queue.length > 0) {
      const w = this.idle.pop()!;
      const item = this.queue.shift()!;
      this.waiting.set(w, item);
      this.chunkStarted(item);
      w.postMessage({ index: 0, job: item.job });
    }
  }

  /** A chunk starts: its job kept beside the progress file for a replay, and its row in the file. */
  private chunkStarted(item: Item): void {
    if (this.progress === null) return;
    const kept = keepChunk(this.progressFile, { pool: "discover", job: item.job });
    if (kept.file !== null) item.file = kept.file;
    item.chunk = this.progress.start({ key: `${item.job.kind} ${this.started++}`, ...chunkNamed(item.job.kind, item.job.input), replay: kept.replay });
  }

  /** A chunk ends (null: it threw): its row leaves the file and its kept job goes. */
  private chunkEnded(item: Item, ms: number | null): void {
    if (this.progress === null || item.chunk === undefined) return;
    if (ms === null) this.progress.drop(item.chunk);
    else this.progress.end(item.chunk, ms / 1000, item.part !== true);
    if (item.file !== undefined) rmSync(item.file, { force: true });
  }

  /** A chunk past the harder bound: its thread is ended and its job fails with the chunk named. */
  private stopChunk(id: number): void {
    for (const [w, item] of this.waiting) {
      if (item.chunk !== id) continue;
      const seen = this.progress!.read().stopped!;
      this.waiting.delete(w);
      this.progress!.drop(id);
      this.threads.splice(this.threads.indexOf(w), 1);
      void w.terminate();
      item.reject(new ChunkStuck(seen));
      return;
    }
  }

  private count(job: Job, result: unknown, ms: number): void {
    this.spent[job.kind] = (this.spent[job.kind] ?? 0) + ms / 1000;
    if (job.kind === "lab") this.fights += (result as unknown[]).length;
    this.onPlayed?.(job.kind, ms);
  }

  /** Plays a job on a worker (or here, with no workers): its result and the thread-milliseconds it took. */
  private playTimed<K extends JobKind>(kind: K, input: JobMap[K][0], part = false): Promise<{ result: JobMap[K][1]; ms: number }> {
    const job = { kind, input } as Job;
    if (this.workers === 0) {
      const item: Item = { job, resolve: () => {}, reject: () => {}, part };
      this.chunkStarted(item);
      const t0 = performance.now();
      return runJob(job).then((r) => {
        const ms = performance.now() - t0;
        this.chunkEnded(item, ms);
        this.count(job, r, ms);
        return { result: r as JobMap[K][1], ms };
      });
    }
    return new Promise<{ result: unknown; ms: number }>((resolve, reject) => {
      this.queue.push({ job, resolve, reject, part });
      this.pump();
    }) as Promise<{ result: JobMap[K][1]; ms: number }>;
  }

  private play<K extends JobKind>(kind: K, input: JobMap[K][0]): Promise<JobMap[K][1]> {
    return this.playTimed(kind, input).then((x) => x.result);
  }

  /** A lab job fight by fight: those on disk are read, the rest played and kept. */
  private async lab(job: LabJob): Promise<FightOut[]> {
    const cache = this.cache!;
    const g = job.gauntlet;
    const which = job.only ?? Array.from({ length: g.fights.length * g.shuffles }, (_, i) => i);
    const keyOf = (idx: number): string => {
      const i = Math.floor(idx / g.shuffles);
      const own = this.fightContent === null ? [] : [this.fightContent(job.build, g.fights[i]!)];
      return Cache.key([this.salt, "fight", job.game, job.shape, job.pilot, job.build, g.fights[i], fightSeed(g, i, idx % g.shuffles), ...own]);
    };
    const keys = which.map(keyOf);
    const missing = which.filter((_, n) => !cache.has(keys[n]!));
    this.cached += which.length - missing.length;
    for (const k of keys) if (cache.has(k)) this.cachedSeconds += cache.costOf(k) / 1000;
    if (missing.length === 0) this.progress?.fromCache();
    if (missing.length > 0) {
      const played = await this.playTimed("lab", { ...job, only: missing }, missing.length < which.length);
      missing.forEach((idx, n) => cache.put(keyOf(idx), played.result[n], played.ms / missing.length));
    }
    return keys.map((k) => cache.get(k) as FightOut);
  }

  run<K extends JobKind>(kind: K, input: JobMap[K][0]): Promise<JobMap[K][1]> {
    return this.costed(kind, input).then((x) => x.result);
  }

  /** A job's key in the cache: the salt, the job, and what the job rests on beside its input (`jobContent`). */
  private keyOf(kind: JobKind, input: unknown): string {
    return Cache.key([this.salt, kind, input, ...(this.jobContent === null ? [] : [this.jobContent(kind, input)])]);
  }

  /** Whether a job (not a lab job) is kept in the cache, so reading it costs nothing. */
  isCached(kind: Exclude<JobKind, "lab">, input: unknown): boolean {
    return this.cache !== null && this.cache.has(this.keyOf(kind, input));
  }

  /** A job as `run` plays it, with the thread-milliseconds it took now: 0 and `cached` when read from the cache. */
  costed<K extends JobKind>(kind: K, input: JobMap[K][0]): Promise<{ readonly result: JobMap[K][1]; readonly ms: number; readonly cached: boolean }> {
    this.progress?.plan(1);
    if (this.cache === null) return this.playTimed(kind, input).then((x) => ({ ...x, cached: false }));
    if (kind === "lab") return (this.lab(input as LabJob) as Promise<JobMap[K][1]>).then((result) => ({ result, ms: 0, cached: false }));
    const cache = this.cache;
    const key = this.keyOf(kind, input);
    if (cache.has(key)) {
      this.cachedSeconds += cache.costOf(key) / 1000;
      this.progress?.fromCache();
      return Promise.resolve({ result: cache.get(key) as JobMap[K][1], ms: 0, cached: true });
    }
    return this.playTimed(kind, input).then((x) => {
      cache.put(key, x.result, x.ms);
      return { ...x, cached: false };
    });
  }

  /** Thread-seconds in jobs so far, every kind together. */
  threadSeconds(): number {
    return Object.values(this.spent).reduce((a, b) => a + b, 0);
  }

  all<K extends JobKind>(kind: K, inputs: readonly JobMap[K][0][]): Promise<JobMap[K][1][]> {
    return Promise.all(inputs.map((i) => this.run(kind, i)));
  }

  /** Ends every thread and gives the slots back; the progress file ends done, or failed with `error`. */
  async close(error?: unknown): Promise<void> {
    await Promise.all(this.threads.map((w) => w.terminate()));
    this.slots?.release();
    this.progress?.close(error);
    if (this.progressFile !== null && this.progress?.read().state === "done") rmSync(chunksDir(this.progressFile), { recursive: true, force: true });
  }
}

/** A tool's exit code when a chunk of its measure was stopped as stuck (`lab.chunk-stuck`). */
export const STUCK_EXIT = 3;

/**
 * Awaits a tool's measure. A throw, a stuck chunk's included, closes the pool with it (the progress file ends "stopped"
 * with the chunk, or "failed" with the message), says it, and ends the tool: STUCK_EXIT for a stuck chunk, 1 otherwise.
 * A measure never passes or waits silently on a chunk that will not end.
 */
export async function measureOn<T>(pool: Pool, work: Promise<T>): Promise<T> {
  try {
    return await work;
  } catch (e) {
    await pool.close(e);
    console.error(e instanceof Error ? e.message : String(e));
    process.exit(e instanceof ChunkStuck ? STUCK_EXIT : 1);
  }
}
