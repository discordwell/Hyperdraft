// The pool's worker: runs each job it is sent and posts the result back.

import { parentPort } from "node:worker_threads";
import type { Job } from "./jobs.ts";
import { runJob } from "./jobs.ts";
import { beNice } from "../../lock/src/polite.ts";

const port = parentPort;
if (port === null) throw new Error("worker.ts runs only as a worker thread");
// A round's sim gives way to the machine's other work (lock polite.ts).
beNice();

port.on("message", (env: { index: number; job: Job }) => {
  const t0 = performance.now();
  runJob(env.job).then(
    (result) => port.postMessage({ index: env.index, ok: true, result, ms: performance.now() - t0 }),
    (err: unknown) => port.postMessage({ index: env.index, ok: false, error: String((err as Error)?.stack ?? err) }),
  );
});
