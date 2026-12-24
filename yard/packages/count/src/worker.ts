import { constants, setPriority } from "node:os";
import { parentPort } from "node:worker_threads";
import type { WorkOf } from "./work.ts";
import { doWork } from "./work.ts";

// Whoever plays on this machine goes first.
try {
  setPriority(constants.priority.PRIORITY_LOW);
} catch {}

parentPort!.on("message", (w: WorkOf) => {
  doWork(w).then(
    (out) => parentPort!.postMessage({ out }),
    (e: unknown) => parentPort!.postMessage({ error: String((e as Error)?.stack ?? e) }),
  );
});
