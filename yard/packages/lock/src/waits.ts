// A loop's waits for the worker lock, noted for whoever times the loop. A stage's end runs its lane's loop under a
// budget (L86), and the loop's steps take their workers from the machine's lock: while other jobs hold the slots a step
// stands waiting and does no work. That time is the machine's other jobs, not the loop's, so the budget does not count
// it (2026-12-08: a stage was refused twice at its end with its loop still waiting for slots).

import { appendFileSync } from "node:fs";

/** The env var naming the file a loop notes its waits in. Unset, nothing is noted. */
export const WAITS_ENV = "YARD_LOOP_WAITS";

/** One line at a wait's start ("+") or end ("-"), with its time, when someone timing the loop asked for them. */
export function noteWait(mark: "+" | "-", now: number = Date.now()): void {
  const file = process.env[WAITS_ENV];
  if (file === undefined || file === "") return;
  try {
    appendFileSync(file, `${mark} ${now}\n`);
  } catch {
    // the timer then credits nothing for this wait
  }
}

/**
 * How long a loop has waited so far, from its waits file's text: the time during which at least one of its steps
 * stood waiting for slots. A wait still open is counted up to `now`.
 */
export function waitedMs(text: string, now: number): number {
  let open = 0;
  let since = 0;
  let total = 0;
  for (const line of text.split("\n")) {
    const m = /^([+-]) (\d+)$/.exec(line.trim());
    if (m === null) continue;
    const at = Number(m[2]);
    if (m[1] === "+") {
      if (open === 0) since = at;
      open++;
    } else if (open > 0) {
      open--;
      if (open === 0) total += Math.max(0, at - since);
    }
  }
  return total + (open > 0 ? Math.max(0, now - since) : 0);
}

/** The most a budget is stretched for a step that ran on fewer workers than it asked for. */
export const GRANT_CAP = 4;

/** One line when a step starts on its grant: the workers it asked for and the workers it got. */
export function noteGrant(asked: number, got: number, now: number = Date.now()): void {
  const file = process.env[WAITS_ENV];
  if (file === undefined || file === "") return;
  try {
    appendFileSync(file, `g ${Math.max(1, Math.floor(asked))} ${Math.max(1, Math.floor(got))} ${now}\n`);
  } catch {
    // the timer then stretches nothing for this step
  }
}

/**
 * How much longer a loop's work is expected to take for the workers it was not given: the largest asked-over-got of
 * its steps, at least 1 and at most GRANT_CAP. A step that asked for six workers and started on two (the lock's
 * patience) does a third of the work a second, and that is the machine's sharing, not the loop's tests.
 */
export function grantFactor(text: string): number {
  let f = 1;
  for (const line of text.split("\n")) {
    const m = /^g (\d+) (\d+) \d+$/.exec(line.trim());
    if (m !== null) f = Math.max(f, Number(m[1]) / Math.max(1, Number(m[2])));
  }
  return Math.min(GRANT_CAP, f);
}
