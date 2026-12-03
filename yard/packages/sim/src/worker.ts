// The pool's worker: runs each task it is sent and posts the result back.

import { parentPort } from "node:worker_threads";
import type { Task } from "./task.ts";
import { runTask } from "./task.ts";

const port = parentPort;
if (port === null) throw new Error("worker.ts runs only as a worker thread");

port.on("message", (job: { index: number; task: Task }) => {
  runTask(job.task).then(
    (result) => port.postMessage({ index: job.index, ok: true, result }),
    (err: unknown) => port.postMessage({ index: job.index, ok: false, error: String((err as Error)?.stack ?? err) }),
  );
});
