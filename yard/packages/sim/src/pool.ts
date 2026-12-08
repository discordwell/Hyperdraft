// A worker pool on node:worker_threads (no dependencies). Each worker runs
// jobs (jobs.ts: whole runs, fights, lookahead labels) one at a time and posts
// back their compact results; the pool hands out jobs as workers free up and
// returns results in job order.

import { Worker } from "node:worker_threads";
import { lease, machineSlots } from "../../lock/src/index.ts";
import type { Lease } from "../../lock/src/index.ts";
import type { Job, JobKind, JobMap } from "./jobs.ts";
import type { Task, TaskResult } from "./task.ts";

type Envelope = { readonly index: number; readonly job: Job };
type Reply = { readonly index: number; readonly ok: true; readonly result: unknown } | { readonly index: number; readonly ok: false; readonly error: string };

/** The machine's fast cores (the worker lock owns the count). */
export { fastCores } from "../../lock/src/index.ts";

/**
 * Workers every sim tool, `pnpm game` and `pnpm game:soak` use by default (loops-game, 2026-12-05): the fast cores
 * less 4, left for the rest of the machine's work (the machine is shared; a job that took every core pushed its load
 * past 100), at least 1. On this machine's 12 performance cores, 8. `--workers N` sets another.
 */
export function defaultWorkers(): number {
  return machineSlots();
}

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
 * share, giving the slot back.
 */
export async function runJobs<K extends JobKind>(
  kind: K,
  inputs: readonly JobMap[K][0][],
  workers = defaultWorkers(),
  onResult?: (index: number, r: JobMap[K][1]) => boolean | void,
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
      const feed = (w: Worker) => {
        const env = queue.shift();
        if (env !== undefined) w.postMessage(env);
      };
      const start = () => {
        const w = new Worker(url);
        threads.push(w);
        alive++;
        w.on("message", (reply: Reply) => {
          if (stopped) return;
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
  }
  return results;
}

/** Whole-run tasks (task.ts) on the pool. A task that throws rejects the whole run with its first seed. */
export async function runPool(
  tasks: readonly Task[],
  workers = defaultWorkers(),
  onResult?: (index: number, r: TaskResult) => boolean | void,
): Promise<(TaskResult | undefined)[]> {
  try {
    return await runJobs("runs", tasks, workers, onResult);
  } catch (err) {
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
