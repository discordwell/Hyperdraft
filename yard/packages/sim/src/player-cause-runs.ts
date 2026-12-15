// The player-cause reading (player-cause.ts) on an arm of whole runs: the arm played by its player, watched, and by
// the wider player, paired by seed on the worker pool. `pnpm sim:cause` prints it; a stage's job and any measure of
// whole runs call `readRunsCause`.

import type { Difficulty } from "@yard/core";
import type { RunRow } from "./metrics.ts";
import type { Overrides } from "./overrides.ts";
import type { HeadlineRead, PlayerCause, PlayerCauseLimits } from "./player-cause.ts";
import type { DraftsRead } from "./player-cause.ts";
import { DRAFTS_BELOW, PLAYER_CAUSE_LIMITS, judgePlayerCause, pairedHeadline, turnsRead, widerSpec } from "./player-cause.ts";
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

/**
 * The reading on a runs arm: its player watched (each turn it searched read again by the wider search), and the wider
 * player on the same seeds. `base` is the arm already played by its watched player, when the measure has it.
 */
export async function readRunsCause(a: RunsArm, o: { readonly workers: number; readonly limits?: PlayerCauseLimits; readonly headline?: RunsHeadline; readonly base?: readonly RunRow[]; readonly progress?: ProgressFile | null }): Promise<PlayerCause & { readonly rows: { readonly base: readonly RunRow[]; readonly wider: readonly RunRow[]; readonly drafts?: readonly RunRow[] } }> {
  const limits = o.limits ?? PLAYER_CAUSE_LIMITS;
  const watched: BotSpec = { ...a.spec, watch: { width: limits.width, margin: limits.margin, ...(limits.every === undefined ? {} : { every: limits.every }) } };
  const wider = widerSpec(a.spec, limits.width);
  const base = o.base ?? (await playRuns(a, watched, o.workers, 5, o.progress ?? null));
  const wide = await playRuns(a, wider, o.workers, 5, o.progress ?? null);
  const turns = turnsRead(base);
  const headline = runsHeadline(o.headline ?? "runs won", base, wide);
  // Where the player wins too few runs for a measure, its run policy is read too (ask last-train T5-cause-run-policy:
  // a five-times-wider fight search also won 0 of 200, so the reading said "trusted" of a player that skipped all 14
  // card rewards of a run). The same player taking the first card of every reward, on the same seeds.
  const won = base.filter((r) => r.result === "won").length;
  let drafts: DraftsRead | null = null;
  let draftRows: RunRow[] = [];
  if (won < DRAFTS_BELOW && a.spec.draft === undefined) {
    const spec: BotSpec = { ...a.spec, draft: { kind: "first" } };
    draftRows = await playRuns(a, spec, o.workers, 5, o.progress ?? null);
    const took = (rows: readonly RunRow[]) => ({ taken: rows.reduce((n, r) => n + (r.growth?.taken ?? 0), 0), offered: rows.reduce((n, r) => n + (r.growth?.taken ?? 0) + (r.growth?.skipped ?? 0), 0) });
    drafts = { spec, headline: runsHeadline("runs won", base, draftRows), took: { player: took(base), drafts: took(draftRows) } };
  }
  const { verdict, reasons } = judgePlayerCause(turns, headline, limits, drafts);
  return { tool: "player-cause", game: a.gameId, arm: a.arm, player: a.spec, wider, limits, turns, headline, ...(drafts === null ? {} : { drafts }), verdict, reasons, rows: { base, wider: wide, ...(drafts === null ? {} : { drafts: draftRows }) } };
}
