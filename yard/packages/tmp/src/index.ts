// Temp folders that go when their owner does, so nothing of ours piles up in the OS temp folder (2026-12-21: about 500
// a day were left there by tests, measures and stage ends, and the disk filled).
//
//   tempDir(prefix)   a tool's or a job's: removed when its process ends, by exit, by an error, or by SIGINT or SIGTERM,
//                     which then end the process as they would have
//   testDir(prefix)   a test's (test.ts): removed when its test file ends
//
// Each folder is also written to the ledger of every test run the process belongs to (YARD_TMP_LEDGER, set by
// global.ts and inherited by every process the run starts), and the run removes what its ledger lists when it ends:
// the backstop for a process killed outright.

import { closeSync, constants, mkdtempSync, openSync, rmSync, writeSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { BroadcastChannel, isMainThread } from "node:worker_threads";

export const LEDGER_ENV = "YARD_TMP_LEDGER";

/** A new folder `<under>/<prefix>XXXXXX`, written to the ledger of each test run this process belongs to. */
export function makeDir(prefix: string, under: string = tmpdir()): string {
  const dir = mkdtempSync(join(under, prefix));
  for (const ledger of (process.env[LEDGER_ENV] ?? "").split(delimiter)) if (ledger !== "") record(ledger, dir);
  return dir;
}

// Appended to, never created: the ledger of a run that has ended is gone, and must stay gone.
function record(ledger: string, dir: string): void {
  let fd: number;
  try {
    fd = openSync(ledger, constants.O_WRONLY | constants.O_APPEND);
  } catch {
    return;
  }
  try {
    writeSync(fd, `${dir}\n`);
  } finally {
    closeSync(fd);
  }
}

const live = new Set<string>();
const ends = new Set<() => void>();
// Not SIGHUP: a listener would undo nohup's ignoring it (harness/jobs/away.ts starts its jobs under nohup).
const SIGNALS = ["SIGINT", "SIGTERM"] as const;

export function removeDir(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  live.delete(dir);
}

function runEnds(): void {
  for (const end of ends) end();
  ends.clear();
}

function onSignal(signal: NodeJS.Signals): void {
  // Another listener decides what this signal does; if it ends the process, the exit hook runs the ends.
  if (process.listenerCount(signal) > 1) return;
  runEnds();
  for (const s of SIGNALS) process.removeListener(s, onSignal);
  process.kill(process.pid, signal);
}

/** Runs `end` once when this process ends: on exit, on an error that ends it, on SIGINT or SIGTERM, which then end the
 * process as they would have. */
export function atEnd(end: () => void): void {
  if (ends.size === 0) {
    process.on("exit", runEnds);
    for (const s of SIGNALS) process.on(s, onSignal);
  }
  ends.add(end);
}

const removeLive = (): void => {
  for (const dir of live) removeDir(dir);
};

function keepTillEnd(dir: string): void {
  live.add(dir);
  atEnd(removeLive);
}

/** Where a worker thread hands its folders to the main thread: a thread's folder is its process's, since a thread may
 * hand its folders back (harness/test/dryrun/walk.ts). */
export const handed = new BroadcastChannel("yard-tmp");
handed.unref();
if (isMainThread) handed.onmessage = (e) => keepTillEnd(String((e as MessageEvent).data));

/** A new folder in the OS temp folder (or in `under`), removed when this process ends (atEnd). */
export function tempDir(prefix: string, o: { readonly under?: string } = {}): string {
  const dir = makeDir(prefix, o.under);
  if (isMainThread) keepTillEnd(dir);
  else handed.postMessage(dir);
  return dir;
}
