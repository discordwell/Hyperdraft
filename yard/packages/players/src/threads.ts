// Threads for a tool that somebody waits for: the look and the weighing of a game whose own quick player is slow.

import { availableParallelism } from "node:os";
import { parentPort, Worker, workerData } from "node:worker_threads";
import { lease } from "../../lock/src/index.ts";
import { beNice } from "../../lock/src/polite.ts";

type Given<Job> = { readonly from: number; readonly jobs: readonly Job[] };
type Back<Done> = { readonly from: number; readonly did: readonly Done[] };
/** Does all of these, as many at once as there are threads, and gives what came of each in the same order. */
export type Work<Job, Done> = (jobs: readonly Job[]) => Promise<readonly Done[]>;
/** The same for somebody who has no more time than `until` (performance.now()): then only the first `least` are still begun, and the others come back undefined. */
export type Within<Job, Done> = (jobs: readonly Job[], until: number, least: number) => Promise<readonly (Done | undefined)[]>;

/**
 * Threads that work for as long as `use` runs: one at once, for somebody waits for this page and a long job may hold every slot of the
 * machine (it did for two minutes and more, 2026-12-25), and the others as slots come free. `worker`: a file that calls `serve`.
 * `atATime`: jobs a thread is given at once; few, for one may last as long as ten others. `urgent`: they do not give way to the machine's other
 * work, as a tool's threads else do: beside twenty jobs that did not, a look of half a minute came to one deal (Ponderous, 2026-12-26).
 */
export async function withThreads<Job, Done, T>({ worker, what, atATime, urgent = false }: { readonly worker: URL; readonly what: string; readonly atATime: number; readonly urgent?: boolean }, use: (work: Work<Job, Done>, within: Within<Job, Done>) => Promise<T>): Promise<T> {
  const threads: Worker[] = [];
  let put: (w: Worker) => void = () => {}, over = false;
  const more = (n: number): void => { for (let i = 0; i < n && !over; i++) { const w = new Worker(worker, { workerData: { urgent } }); threads.push(w); put(w); } };
  more(1);
  const slots = lease(Math.min(8, availableParallelism()) - 1, { what, onGrant: more, onWait: () => {} });
  const within: Within<Job, Done> = (jobs, until, least) => new Promise((done, failed) => {
    const all: (Done | undefined)[] = jobs.map(() => undefined);
    let next = 0, busy = 0;
    const feed = (w: Worker): void => {
      if (next < jobs.length && (next < least || performance.now() < until)) {
        const from = next;
        next += atATime;
        busy++;
        w.postMessage({ from, jobs: jobs.slice(from, next) } satisfies Given<Job>);
      } else if (busy === 0) done(all);
    };
    put = (w) => {
      w.removeAllListeners();
      w.on("error", failed);
      w.on("message", ({ from, did }: Back<Done>) => { did.forEach((x, i) => (all[from + i] = x)); busy--; feed(w); });
      feed(w);
    };
    for (const w of threads) put(w);
  });
  try {
    return await use((jobs) => within(jobs, Infinity, 0) as Promise<readonly Done[]>, within);
  } finally {
    over = true;
    slots.release();
    await Promise.all(threads.map((w) => w.terminate()));
  }
}

/** The other end, in the thread's own file: `ready` opens the game once and gives what does a job. In the main thread it does nothing. */
export function serve<Job, Done>(ready: () => Promise<(job: Job) => Done>): void {
  if (parentPort === null) return;
  const port = parentPort;
  if ((workerData as { readonly urgent?: boolean } | null)?.urgent !== true) beNice();
  const does = ready();
  port.on("message", ({ from, jobs }: Given<Job>) => void does.then((one) => port.postMessage({ from, did: jobs.map(one) } satisfies Back<Done>)));
}
