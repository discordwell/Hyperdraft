// A cause chunk on a worker (harness unit ID, item 3; the measure is cause.ts): whole runs of the sim's own loop by an
// arm's player, each kept as the census keeps a run, with what the player-cause readings read of it. Apart from the
// measure, so the code a worker loads (and every census chunk's key, code-stamp.ts) holds none of the sampler's.

import type { Difficulty, Game } from "@yard/core";
import type { BotSpec, GameRef, Overrides, RunRow, WatchRead } from "@yard/sim";
import { runTaskWith } from "@yard/sim";
import type { CensusChunk, CensusRun } from "./census.ts";
import { emptyAgg } from "./census.ts";
import { loadGame } from "./game.ts";

/** A chunk of a cause arm: whole runs of the sim's own loop (task.ts) by `spec`, each with its watch where it is watched. */
export type CauseJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly overrides: Overrides };

/** A run as a cause arm keeps it: the census's run, and what the readings read of it. */
export type CauseRun = CensusRun & {
  readonly encounters: number;
  /** Cut off inside a fight it lost nothing in (sim harness.ts endAtCap): counted apart from wins and losses. */
  readonly stalled: boolean;
  readonly taken: number;
  readonly skipped: number;
  readonly watch?: WatchRead;
};

/** Fights a run won: each encounter it started, less the one it ended in unless it won (sim player-cause-runs.ts). */
const fightsOf = (r: RunRow): number => r.encounters - (r.result === "won" ? 0 : 1);

export function causeRun(r: RunRow): CauseRun {
  const fights = fightsOf(r);
  return { seed: r.seed, result: r.result === "stalled" ? "capped" : r.result, act: r.act, fights, score: fights, acts: [], bosses: [], encounters: r.encounters, stalled: r.result === "stalled", taken: r.growth?.taken ?? 0, skipped: r.growth?.skipped ?? 0, ...(r.watch === undefined ? {} : { watch: r.watch }) };
}

const games = new Map<string, Game>();

/** A cause chunk on a worker: its game (loaded once a thread) and its runs. */
export async function causeJob(job: CauseJob): Promise<CensusChunk> {
  const k = `${job.game.module}#${job.game.export}`;
  let game = games.get(k);
  if (game === undefined) games.set(k, (game = await loadGame(job.game)));
  const r = runTaskWith(game, { game: job.game, spec: job.spec, seeds: job.seeds, difficulty: job.difficulty, overrides: job.overrides });
  return { runs: r.rows.map(causeRun), agg: emptyAgg() };
}
