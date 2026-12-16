// What the player-cause reading (player-cause.ts) reads on an arm of whole runs: the arm, its headline, and its runs
// played on the worker pool. The reading itself is played breadth first on a budget by discover's cause.ts (`pnpm
// sim:cause`; harness unit ID).

import type { Difficulty } from "@yard/core";
import type { RunRow } from "./metrics.ts";
import type { Overrides } from "./overrides.ts";
import type { HeadlineRead } from "./player-cause.ts";
import { pairedHeadline } from "./player-cause.ts";
import { runPool } from "./pool.ts";
import type { ProgressFile } from "./progress.ts";
import type { BotSpec, GameRef, Task, TaskResult } from "./task.ts";
import { runTask } from "./task.ts";

/** An arm of whole runs: who plays it, on what, on which seeds. */
export type RunsArm = {
  readonly game: GameRef;
  readonly gameId: string;
  readonly spec: BotSpec;
  readonly seeds: readonly number[];
  readonly difficulty: Difficulty;
  readonly overrides: Overrides;
  /** The arm in words, for the reading. */
  readonly arm: string;
};

/** The headline a runs arm is read by: runs won, or fights won a run (where few runs are won, it still moves). */
export type RunsHeadline = "runs won" | "fights won";

/** Fights a run won: each encounter it started, less the one it ended in unless it won. */
export const fightsWon = (r: RunRow): number => r.encounters - (r.result === "won" ? 0 : 1);

/** The headline of two arms' rows, paired by seed. */
export function runsHeadline(name: RunsHeadline, base: readonly RunRow[], wider: readonly RunRow[]): HeadlineRead {
  const by = (rows: readonly RunRow[]) => new Map(rows.map((r) => [r.seed, r]));
  const b = by(base);
  const w = by(wider);
  const seeds = [...b.keys()].filter((s) => w.has(s)).sort((x, y) => x - y);
  const value = (r: RunRow) => (name === "runs won" ? (r.result === "won" ? 1 : 0) : fightsWon(r));
  const stalled = (m: Map<number, RunRow>) => seeds.filter((s) => m.get(s)!.result === "stalled").length;
  return { ...pairedHeadline(name, seeds.map((s) => value(b.get(s)!)), seeds.map((s) => value(w.get(s)!))), stalled: { base: stalled(b), wider: stalled(w) } };
}

/** Plays the arm's runs with `spec` on `workers` threads (0: this one), in seed chunks of `size`. */
export async function playRuns(a: RunsArm, spec: BotSpec, workers: number, size = 5, progress: ProgressFile | null = null): Promise<RunRow[]> {
  const tasks: Task[] = [];
  for (let i = 0; i < a.seeds.length; i += size) tasks.push({ game: a.game, spec, seeds: a.seeds.slice(i, i + size), difficulty: a.difficulty, overrides: a.overrides });
  const results: (TaskResult | undefined)[] = workers === 0 ? await Promise.all(tasks.map((t) => runTask(t))) : await runPool(tasks, workers, undefined, progress);
  return results.flatMap((r) => (r === undefined ? [] : r.rows));
}
