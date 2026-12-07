// One scenario of the dry run, walked on a thread of its own (session.ts, `walkApart`): it drives the scenario to
// its end, or to its first halt, and hands back the dry run as data. Its folders stay for the test to read and
// remove.

import { rmSync } from "node:fs";
import { parentPort, workerData } from "node:worker_threads";
import { CONFIG_DIR } from "../stage/scratch.ts";
import { DryRun, type Script, drive } from "./session.ts";

const { script, haltAt } = workerData as { readonly script: Script; readonly haltAt: boolean };
const run = new DryRun(script);
const fails: string[] = [];
await drive(run, (ok, what) => void (ok || fails.push(what)), haltAt ? (o) => o.standing === "halted" : undefined);
parentPort!.postMessage({ data: run.data(), fails });
rmSync(CONFIG_DIR, { recursive: true, force: true }); // this thread's own git config; the test reads with its own
