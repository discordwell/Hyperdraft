// A worker pool on node:worker_threads. One pool lives for a whole discovery, so its threads keep their games and bots.
// The machine is shared: the default is 4 workers and the tool never starts more than it is given.

import { Worker } from "node:worker_threads";
import type { DiskCache } from "./cache.ts";
import { CACHE_VERSION, DiskCache as Cache } from "./cache.ts";
import type { Job, JobKind, JobMap } from "./jobs.ts";
import { runJob } from "./jobs.ts";
import { fightSeed } from "./lab.ts";
import type { FightOut, LabJob } from "./types.ts";

type Reply = { readonly index: number; readonly ok: true; readonly result: unknown; readonly ms: number } | { readonly index: number; readonly ok: false; readonly error: string };

export const DEFAULT_WORKERS = 4;

export class Pool {
  private readonly threads: Worker[] = [];
  private readonly idle: Worker[] = [];
  private readonly queue: { job: Job; resolve: (r: unknown) => void; reject: (e: Error) => void }[] = [];
  private readonly waiting = new Map<Worker, { job: Job; resolve: (r: unknown) => void; reject: (e: Error) => void }>();
  /** Thread-seconds spent in jobs, by kind. */
  readonly spent: Record<string, number> = {};
  /** Lab fights played, and lab fights read from the disk cache instead. */
  fights = 0;
  cached = 0;
  readonly workers: number;
  private readonly cache: DiskCache | null;
  private readonly salt: string;

  /** `workers` 0 runs every job on this thread (tests). With a cache, a result already on disk is not played again; `salt` names the game's content. */
  constructor(workers = DEFAULT_WORKERS, cache: DiskCache | null = null, salt = "") {
    this.workers = workers;
    this.cache = cache;
    this.salt = `${CACHE_VERSION}|${salt}`;
    const url = new URL("./worker.ts", import.meta.url);
    for (let i = 0; i < workers; i++) {
      const w = new Worker(url);
      w.on("message", (reply: Reply) => {
        const p = this.waiting.get(w);
        this.waiting.delete(w);
        if (p !== undefined) {
          if (reply.ok) {
            this.count(p.job, reply.result, reply.ms);
            p.resolve(reply.result);
          } else p.reject(new Error(reply.error));
        }
        this.idle.push(w);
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
  }

  private pump(): void {
    while (this.idle.length > 0 && this.queue.length > 0) {
      const w = this.idle.pop()!;
      const item = this.queue.shift()!;
      this.waiting.set(w, item);
      w.postMessage({ index: 0, job: item.job });
    }
  }

  private count(job: Job, result: unknown, ms: number): void {
    this.spent[job.kind] = (this.spent[job.kind] ?? 0) + ms / 1000;
    if (job.kind === "lab") this.fights += (result as unknown[]).length;
  }

  private play<K extends JobKind>(kind: K, input: JobMap[K][0]): Promise<JobMap[K][1]> {
    const job = { kind, input } as Job;
    if (this.workers === 0) {
      const t0 = performance.now();
      return runJob(job).then((r) => {
        this.count(job, r, performance.now() - t0);
        return r as JobMap[K][1];
      });
    }
    return new Promise<unknown>((resolve, reject) => {
      this.queue.push({ job, resolve, reject });
      this.pump();
    }) as Promise<JobMap[K][1]>;
  }

  /** A lab job fight by fight: those on disk are read, the rest played and kept. */
  private async lab(job: LabJob): Promise<FightOut[]> {
    const cache = this.cache!;
    const g = job.gauntlet;
    const which = job.only ?? Array.from({ length: g.fights.length * g.shuffles }, (_, i) => i);
    const keyOf = (idx: number): string => {
      const i = Math.floor(idx / g.shuffles);
      return Cache.key([this.salt, "fight", job.game, job.shape, job.pilot, job.build, g.fights[i], fightSeed(g, i, idx % g.shuffles)]);
    };
    const keys = which.map(keyOf);
    const missing = which.filter((_, n) => !cache.has(keys[n]!));
    this.cached += which.length - missing.length;
    if (missing.length > 0) {
      const played = await this.play("lab", { ...job, only: missing });
      missing.forEach((idx, n) => cache.put(keyOf(idx), played[n]));
    }
    return keys.map((k) => cache.get(k) as FightOut);
  }

  run<K extends JobKind>(kind: K, input: JobMap[K][0]): Promise<JobMap[K][1]> {
    if (this.cache === null) return this.play(kind, input);
    if (kind === "lab") return this.lab(input as LabJob) as Promise<JobMap[K][1]>;
    const cache = this.cache;
    const key = Cache.key([this.salt, kind, input]);
    if (cache.has(key)) return Promise.resolve(cache.get(key) as JobMap[K][1]);
    return this.play(kind, input).then((r) => {
      cache.put(key, r);
      return r;
    });
  }

  /** Thread-seconds in jobs so far, every kind together. */
  threadSeconds(): number {
    return Object.values(this.spent).reduce((a, b) => a + b, 0);
  }

  all<K extends JobKind>(kind: K, inputs: readonly JobMap[K][0][]): Promise<JobMap[K][1][]> {
    return Promise.all(inputs.map((i) => this.run(kind, i)));
  }

  async close(): Promise<void> {
    await Promise.all(this.threads.map((w) => w.terminate()));
  }
}
