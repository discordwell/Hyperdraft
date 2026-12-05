// A worker pool on node:worker_threads (no dependencies). Each worker runs
// jobs (jobs.ts: whole runs, fights, lookahead labels) one at a time and posts
// back their compact results; the pool hands out jobs as workers free up and
// returns results in job order.

import { Worker } from "node:worker_threads";
import { availableParallelism } from "node:os";
import { execFileSync } from "node:child_process";
import type { Job, JobKind, JobMap } from "./jobs.ts";
import type { Task, TaskResult } from "./task.ts";

type Envelope = { readonly index: number; readonly job: Job };
type Reply = { readonly index: number; readonly ok: true; readonly result: unknown } | { readonly index: number; readonly ok: false; readonly error: string };

let fast: number | null = null;

/** The machine's fast cores: on Apple silicon its performance cores (sysctl hw.perflevel0), elsewhere every core. */
export function fastCores(): number {
  if (fast !== null) return fast;
  let n = 0;
  if (process.platform === "darwin") {
    try {
      n = Number(execFileSync("sysctl", ["-n", "hw.perflevel0.physicalcpu"], { encoding: "utf8" }).trim());
    } catch {
      n = 0;
    }
  }
  fast = Number.isInteger(n) && n > 0 ? n : availableParallelism();
  return fast;
}

/**
 * Workers every sim tool, `pnpm game` and `pnpm game:soak` use by default (loops-game, 2026-12-05): the fast cores
 * less 4, left for the rest of the machine's work (the machine is shared; a job that took every core pushed its load
 * past 100), at least 1. On this machine's 12 performance cores, 8. `--workers N` sets another.
 */
export function defaultWorkers(): number {
  return Math.max(1, fastCores() - 4);
}

/**
 * Runs every job of one kind on up to `workers` threads. `onResult` sees each
 * result as it lands (in completion order) and may return true to stop: no
 * more jobs start, jobs still running are dropped, and their slots stay
 * undefined. The promise resolves with the results in job order. A job that
 * throws rejects the whole run.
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
  try {
    await new Promise<void>((resolve, reject) => {
      let pending = inputs.length;
      let stopped = false;
      const feed = (w: Worker) => {
        const env = queue.shift();
        if (env !== undefined) w.postMessage(env);
      };
      for (let i = 0; i < n; i++) {
        const w = new Worker(url);
        threads.push(w);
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
          } else feed(w);
        });
        w.on("error", reject);
        feed(w);
      }
    });
  } finally {
    await Promise.all(threads.map((w) => w.terminate()));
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
