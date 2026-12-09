// What the players' gates' plants start from: a job's result as the job runner writes it (harness/cmd/job.ts), with a
// sound ladder folded by the ladder's own fold (harness/jobs/ladder.ts `foldLadder`) from runs made up in code, and a
// sound run of the pilot over the game's own cards. A plant changes one thing and writes it as the game's result in a
// runs folder of its own.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Ctx, Game } from "../../checks/types.ts";
import type { JobCtx, JobResult } from "../../checks/players/job-result.ts";
import { foldLadder } from "../../jobs/ladder.ts";
import { LIMITS } from "../../targets.ts";

/** The ladder's rungs, lowest first, and the share of a hundred seeds each wins: a ladder in which each beats the one below. */
export const SOUND_RUNGS: readonly (readonly [string, number])[] = [["random", 0], ["greedy", 10], ["search", 25], ["reference", 40], ["rollouts", 45]];

/** A ladder of these rungs on the confirm seeds, folded as the job folds it: a seed is won by every rung whose share reaches it. */
export function ladderOf(rungs: readonly (readonly [string, number])[], seeds = LIMITS["seeds.confirm"].value) {
  const defs = rungs.map(([id]) => ({ id, what: id, flags: [], runSeconds: 1 }));
  const chunks = rungs.map(([id]) => ({ id: `${id}-0` }));
  const rank = (seed: number) => (seed * 37) % 100;
  const results = rungs.map(([, share]) => ({ rows: Array.from({ length: seeds }, (_, seed) => ({ seed, result: rank(seed) < share ? "won" : "lost", act: 1, bossHp: null })), stats: { encounters: {} } }));
  return foldLadder(defs, chunks, results);
}

/** A getting-good job's result, finished, with this ladder. */
export const ladderResult = (game: string, stage: string, measured: unknown, extra: Partial<NonNullable<JobResult["job"]>> = {}): JobResult => ({
  job: { stage, round: 1, game, complete: true, bill: { seeds: LIMITS["seeds.confirm"].value }, ...extra },
  measured,
});

/** The pilot's job result over the game's own cards: every run ended, every card played some of the times it was drawn. */
export function pilotResult(game: Game, gameId: string, change: Record<string, unknown> = {}): JobResult {
  const runs = 100;
  const cards = Object.keys(game.content.cards).sort().map((card) => ({ card, drawn: 150, played: 90, held: 60, playedShare: 60 }));
  return { job: { stage: "A2", round: 1, game: gameId, complete: true, bill: { seeds: runs }, lacks: [{ part: "each mechanic action's uses", tool: "a choice log from the turn search" }] }, measured: { runs, won: 40, winRate: 40, interval: [30, 50], capped: 0, dies: [], cards, ...change } };
}

/** Writes a job result as the game's, in a runs folder of the plant's own, and returns the context that reads it. */
export function plantResult(ctx: Ctx, plant: string, stage: string, result: JobResult): JobCtx {
  const runs = join(ctx.root, "loops", ".cache", "plants", plant, "runs");
  rmSync(runs, { recursive: true, force: true });
  const file = join(runs, ctx.gameId, "results", stage, "r1", "p0.json");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(result));
  return { ...ctx, plant, stage, runs };
}
