// What the player-cause reading (player-cause.ts) reads on an arm of whole runs: the arm, its headline, and its runs
// played on the worker pool. The reading itself is played breadth first on a budget by discover's cause.ts (`pnpm
// sim:cause`; harness unit ID).

import type { Difficulty } from "@yard/core";
import type { RunRow } from "./metrics.ts";
import type { Overrides } from "./overrides.ts";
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

/** Plays the arm's runs with `spec` on `workers` threads (0: this one), in seed chunks of `size`. */
export async function playRuns(a: RunsArm, spec: BotSpec, workers: number, size = 5, progress: ProgressFile | null = null): Promise<RunRow[]> {
  const tasks: Task[] = [];
  for (let i = 0; i < a.seeds.length; i += size) tasks.push({ game: a.game, spec, seeds: a.seeds.slice(i, i + size), difficulty: a.difficulty, overrides: a.overrides });
  const results: (TaskResult | undefined)[] = workers === 0 ? await Promise.all(tasks.map((t) => runTask(t))) : await runPool(tasks, workers, undefined, progress);
  return results.flatMap((r) => (r === undefined ? [] : r.rows));
}
