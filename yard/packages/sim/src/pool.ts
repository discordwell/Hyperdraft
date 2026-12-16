// A worker pool on node:worker_threads (no dependencies). Each worker runs
// jobs (jobs.ts: whole runs, fights, lookahead labels) one at a time and posts
// back their compact results; the pool hands out jobs as workers free up and
// returns results in job order.

import { Worker } from "node:worker_threads";
import { rmSync } from "node:fs";
import { capacity, lease } from "../../lock/src/index.ts";
import type { ProgressFile } from "./progress.ts";
import { ChunkStuck, chunkNamed, keepChunk } from "./progress.ts";
import type { Lease } from "../../lock/src/index.ts";
import type { Job, JobKind, JobMap } from "./jobs.ts";
import type { Task, TaskResult } from "./task.ts";

type Envelope = { readonly index: number; readonly job: Job };
type Reply = { readonly index: number; readonly ok: true; readonly result: unknown } | { readonly index: number; readonly ok: false; readonly error: string };

/** The machine's fast cores (the worker lock owns the count). */
export { fastCores } from "../../lock/src/index.ts";

/**
 * Workers every sim tool, `pnpm game` and `pnpm game:soak` use by default (loops-game, 2026-12-05): the slots the worker
 * lock hands out, `YARD_LOCK_SLOTS` where it is set, else the fast cores less 4, left for the rest of the machine's
 * work (the machine is shared; a job that took every core pushed its load past 100), at least 1. On this machine's 12
 * performance cores, 8. `--workers N` sets another. It read the fast cores alone before (harness unit ID): on the second
 * machine, four cores, a tool given no count ran on one worker though a measure sent there sets the slots it is given.
 */
export function defaultWorkers(): number {
  return capacity();
}

/** How long a pool above its share lets a waiting job wait for one of its jobs to end before it ends a thread mid-job (YARD_POOL_YIELD_MS sets another). */
export const YIELD_AFTER_MS = 20_000;
const yieldAfterMs = (): number => {
  const raw = process.env["YARD_POOL_YIELD_MS"];
  const n = Number(raw);
  return raw !== undefined && raw !== "" && Number.isFinite(n) && n >= 0 ? n : YIELD_AFTER_MS;
};

/**
 * Runs every job of one kind on up to `workers` threads. `onResult` sees each
 * result as it lands (in completion order) and may return true to stop: no
 * more jobs start, jobs still running are dropped, and their slots stay
 * undefined. The promise resolves with the results in job order. A job that
 * throws rejects the whole run.
 *
 * Each thread holds a slot of the machine's worker lock (packages/lock): the
 * pool starts a thread for each slot it is granted, up to `workers`, and
 * ends a thread when no job is left for it or another job waits for its
 * share, giving the slot back. A thread whose job ends gives its slot back
 * there. When no job ends within YIELD_AFTER_MS of another job starting to
 * wait, the thread whose job started last is ended in the middle of it and
 * the job goes back to the front of the queue (a job is a function of its
 * input, so running it again gives the same result): on 2026-12-08 a stage's
 * loop of a minute's tests waited 35 minutes for slots three pools of
 * ten-minute runs held above their share.
 *
 * With `progress` (progress.ts; harness unit HW-b), each job is a chunk of the measure's progress file, its job kept
 * beside it while it runs; a chunk past the harder bound rejects the run with ChunkStuck.
 */
export async function runJobs<K extends JobKind>(
  kind: K,
  inputs: readonly JobMap[K][0][],
  workers = defaultWorkers(),
  onResult?: (index: number, r: JobMap[K][1]) => boolean | void,
  progress: ProgressFile | null = null,
): Promise<(JobMap[K][1] | undefined)[]> {
  const results: (JobMap[K][1] | undefined)[] = new Array(inputs.length);
  if (inputs.length === 0) return [];
  const n = Math.max(1, Math.min(workers, inputs.length));
  const queue: Envelope[] = inputs.map((input, index) => ({ index, job: { kind, input } as Job }));
  const url = new URL("./worker.ts", import.meta.url);
  const threads: Worker[] = [];
  let slots: Lease | null = null;
  try {
    await new Promise<void>((resolve, reject) => {
      let pending = inputs.length;
      let stopped = false;
      let alive = 0;
      // Threads told to end that have not yet: each still holds its slot.
      let ending = 0;
      // What each thread is running and since when; a thread ended in the middle of its job is in `gone`, and
      // whatever it still posts is dropped (its job runs again on another thread).
      const busy = new Map<Worker, { readonly env: Envelope; readonly at: number; readonly chunk: number | null; readonly file: string | null }>();
      progress?.plan(inputs.length);
      const unkeep = (b: { readonly chunk: number | null; readonly file: string | null } | undefined, ms: number | null) => {
        if (b === undefined || b.chunk === null) return;
        if (ms === null) progress!.drop(b.chunk);
        else progress!.end(b.chunk, ms / 1000);
        if (b.file !== null) rmSync(b.file, { force: true });
      };
      if (progress !== null)
        progress.onStop = (id, chunk) => {
          for (const [w, b] of busy) {
            if (b.chunk !== id) continue;
            busy.delete(w);
            gone.add(w);
            progress.drop(id);
            stopped = true;
            reject(new ChunkStuck(chunk));
            return;
          }
        };
      const gone = new Set<Worker>();
      let overSince: number | null = null;
      let overSeen = 0;
      const feed = (w: Worker) => {
        const env = queue.shift();
        if (env === undefined) return;
        const kept = progress === null ? null : keepChunk(progress.path, { pool: "sim", job: env.job });
        const chunk = progress === null ? null : progress.start({ key: `${kind} ${env.index}`, ...chunkNamed(kind, env.job.input), replay: kept!.replay });
        busy.set(w, { env, at: Date.now(), chunk, file: kept?.file ?? null });
        w.postMessage(env);
      };
      /** Called while the lease holds more than its share and another job waits (each poll of the lock). */
      const yieldSlot = (excess: number) => {
        const now = Date.now();
        if (overSince === null || now - overSeen > 2000) overSince = now;
        overSeen = now;
        if (stopped || excess <= ending || now - overSince < yieldAfterMs()) return;
        let last: Worker | null = null;
        for (const [w, b] of busy) if (last === null || b.at > busy.get(last)!.at) last = w;
        if (last === null) return;
        queue.unshift(busy.get(last)!.env);
        unkeep(busy.get(last), null);
        busy.delete(last);
        gone.add(last);
        alive--;
        ending++;
        overSince = null;
        void last.terminate().then(() => {
          ending--;
          slots!.give(1);
        });
      };
      const start = () => {
        const w = new Worker(url);
        threads.push(w);
        alive++;
        w.on("message", (reply: Reply) => {
          if (stopped || gone.has(w)) return;
          const b = busy.get(w);
          unkeep(b, reply.ok ? Date.now() - b!.at : null);
          busy.delete(w);
          if (!reply.ok) {
            reject(new Error(`${kind} job ${reply.index}: ${reply.error}`));
            return;
          }
          const result = reply.result as JobMap[K][1];
          results[reply.index] = result;
          const stop = onResult?.(reply.index, result) === true;
          pending--;
          if (pending === 0 || stop) {
            stopped = true;
            resolve();
          } else if (queue.length === 0 || slots!.excess > ending) {
            // No job left for this thread, or another job waits for its share: the thread ends, and once it has, its
            // slot goes back (with no job left, the pool stops asking for it).
            const done = queue.length === 0;
            alive--;
            ending++;
            void w.terminate().then(() => {
              ending--;
              if (done) slots!.setWant(slots!.held - 1);
              else slots!.give(1);
            });
          } else feed(w);
        });
        w.on("error", reject);
        feed(w);
      };
      slots = lease(n, {
        what: `sim ${kind}`,
        onExcess: yieldSlot,
        onGrant: (added) => {
          if (stopped) return;
          for (let i = 0; i < added && queue.length > 0; i++) start();
          if (alive + ending < slots!.held) slots!.setWant(alive + ending);
        },
      });
    });
  } finally {
    await Promise.all(threads.map((w) => w.terminate()));
    (slots as Lease | null)?.release();
    if (progress !== null) progress.onStop = null;
  }
  return results;
}

/** Whole-run tasks (task.ts) on the pool. A task that throws rejects the whole run with its first seed. */
export async function runPool(
  tasks: readonly Task[],
  workers = defaultWorkers(),
  onResult?: (index: number, r: TaskResult) => boolean | void,
  progress: ProgressFile | null = null,
): Promise<(TaskResult | undefined)[]> {
  try {
    return await runJobs("runs", tasks, workers, onResult, progress);
  } catch (err) {
    if (err instanceof ChunkStuck) throw err;
    const m = /runs job (\d+)/.exec(String(err));
    const task = m === null ? undefined : tasks[Number(m[1])];
    throw task === undefined ? err : new Error(`task ${m![1]} (seeds ${task.seeds[0]}..): ${String(err)}`);
  }
}

/** Splits seeds into tasks of about `size` each. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
