// A sim pool's worker threads give way to the machine's other work (the coordinator's backlog, 2026-12-18: sims that
// agents start should run niced). A measuring job already runs at the lowest priority (harness/cmd/job.ts), and a
// stage's end must not wait behind anything, so this is for the third kind of claim alone (shares.ts `other`): a
// sim or lab tool an agent or a session starts in a round. Its workers run at SIM_NICE, above a measure's 19 and
// below everything that asked for nothing: an agent's tests, a build, a stage's end.
//
// Called by a worker thread at its start (sim and discover worker.ts). On Linux a thread's priority is its own, so
// only the workers are lowered and the tool's own thread, and whatever it starts afterwards, keep theirs; on macOS
// the priority is the process's, so the whole tool is lowered. It never raises a priority, never runs inside a test
// runner (a test's timing stays as its runner set it), and a system that refuses it is left as it was.
//
//   YARD_SIM_NICE=N    another priority, 0 to 19; 0 or `off` leaves the workers alone

import { getPriority, setPriority } from "node:os";
import { type ClaimKind, kindOf } from "./shares.ts";

/** The priority a round's sim workers run at. */
export const SIM_NICE = 10;
export const NICE_ENV = "YARD_SIM_NICE";

/**
 * The priority a pool's worker takes, or null to leave it: `kind` is what the process's claims are for, `env` its
 * environment, `current` the priority it has now.
 */
export function niceFor(kind: ClaimKind, env: Readonly<Record<string, string | undefined>>, current: number): number | null {
  if (kind !== "other") return null;
  if (env["VITEST"] !== undefined || env["VITEST_WORKER_ID"] !== undefined) return null;
  const raw = env[NICE_ENV];
  let want = SIM_NICE;
  if (raw !== undefined && raw !== "") {
    if (raw === "off") return null;
    const n = Number(raw);
    if (!Number.isInteger(n) || n < 0 || n > 19) return null;
    want = n;
  }
  return want > current ? want : null;
}

/** Lowers the calling thread (Linux) or process (macOS) to the priority `niceFor` gives. Returns what it set, or null. */
export function beNice(env: Readonly<Record<string, string | undefined>> = process.env): number | null {
  try {
    const want = niceFor(kindOf(env["YARD_LOCK_KIND"]), env, getPriority());
    if (want === null) return null;
    setPriority(want);
    return want;
  } catch {
    return null; // a system that refuses it: the worker lock still splits the cores
  }
}
