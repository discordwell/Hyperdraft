// Where a played chunk is, step by step, when one is played alone to find why it does not end (harness unit HW-b; the
// session's trace.ts for the second game's stuck growth chunk, made general). Off unless `watchSteps` (or, in a worker,
// YARD_WATCH_STEPS) names how often to print: `pnpm discover:chunks one <chunk> --watch N` sets it. A run's loop and a
// rollout's print every Nth step with where they are, and any decision that took longer than YARD_WATCH_SLOW_MS
// (default 3000).

import type { GameState } from "@yard/core";

let every = Number(process.env["YARD_WATCH_STEPS"] ?? 0);
const SLOW_MS = Number(process.env["YARD_WATCH_SLOW_MS"] ?? 3000);

/** Whether the watch is on (so callers skip timing when it is not). */
export let watching = every > 0;

/** Prints every `n`th step from now on (0: off). */
export function watchSteps(n: number): void {
  every = n;
  watching = n > 0;
}

/** Where a state is: a fight's case, turn and foes' health, or the screen. */
function whereOf(s: GameState): string {
  const sc = s.screen;
  if (sc.screen !== "encounter") return `${sc.screen}, health ${s.run.hp}`;
  return `fight ${sc.enc.caseId} turn ${sc.enc.turn}, hand ${sc.enc.piles.hand.length}, foes ${sc.enc.enemies.map((e) => e.hp).join(",")}, health ${s.run.hp}`;
}

/** Step `i` of `what` (a run's seed, a rollout), at `s`, its decision `ms` long. */
export function watchStep(what: string, i: number, s: GameState, ms: number): void {
  if (!watching) return;
  if (i % every === 0 || ms > SLOW_MS) console.error(`[watch] ${what} step ${i}${ms > SLOW_MS ? ` (decision ${(ms / 1000).toFixed(1)} s)` : ""}: ${whereOf(s)}`);
}
