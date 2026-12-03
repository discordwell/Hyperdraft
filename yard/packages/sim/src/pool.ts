// A worker pool on node:worker_threads (no dependencies). Each worker runs
// tasks (task.ts) one at a time and posts back their compact results; the
// pool hands out tasks as workers free up and returns results in task order.

import { Worker } from "node:worker_threads";
import { availableParallelism } from "node:os";
import type { Task, TaskResult } from "./task.ts";

type Job = { readonly index: number; readonly task: Task };
type Reply = { readonly index: number; readonly ok: true; readonly result: TaskResult } | { readonly index: number; readonly ok: false; readonly error: string };

/** Workers to use by default: every core but one, at least 1. */
export function defaultWorkers(): number {
  return Math.max(1, availableParallelism() - 1);
}

/**
 * Runs every task on up to `workers` threads. `onResult` sees each result as
 * it lands (in completion order) and may return true to stop: no more tasks
 * start, tasks still running are dropped, and their slots stay undefined. The
 * promise resolves with the results in task order. A task that throws rejects
 * the whole run with its first seed.
 */
export async function runPool(
  tasks: readonly Task[],
  workers = defaultWorkers(),
  onResult?: (index: number, r: TaskResult) => boolean | void,
): Promise<(TaskResult | undefined)[]> {
  const results: (TaskResult | undefined)[] = new Array(tasks.length);
  if (tasks.length === 0) return [];
  const n = Math.max(1, Math.min(workers, tasks.length));
  const queue: Job[] = tasks.map((task, index) => ({ index, task }));
  const url = new URL("./worker.ts", import.meta.url);
  const threads: Worker[] = [];
  try {
    await new Promise<void>((resolve, reject) => {
      let pending = tasks.length;
      let stopped = false;
      const feed = (w: Worker) => {
        const job = queue.shift();
        if (job !== undefined) w.postMessage(job);
      };
      for (let i = 0; i < n; i++) {
        const w = new Worker(url);
        threads.push(w);
        w.on("message", (reply: Reply) => {
          if (stopped) return;
          if (!reply.ok) {
            reject(new Error(`task ${reply.index} (seeds ${tasks[reply.index]!.seeds[0]}..): ${reply.error}`));
            return;
          }
          results[reply.index] = reply.result;
          const stop = onResult?.(reply.index, reply.result) === true;
          pending--;
          if (pending === 0 || stop) {
            stopped = true;
            resolve();
          }
          else feed(w);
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

/** Splits seeds into tasks of about `size` each. */
export function chunk<T>(items: readonly T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}
