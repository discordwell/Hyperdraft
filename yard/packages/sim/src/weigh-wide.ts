// The weighing (weigh.ts) on as many threads as this machine has free: a shop's twenty answers took one of them two to five
// minutes, and a player waits for it at every choice (a language model at Mothlight, 2026-12-25).

import type { Game, GameState } from "@yard/core";
import { defaultWorkers, fastCores, runJobs } from "./pool.ts";
import type { GameRef } from "./task.ts";
import { loadGame } from "./task.ts";
import type { Trial, TrialResult } from "./trials.ts";
import type { Stretch, Tried } from "./weigh.ts";
import { canWeigh, evenFights, weighChoiceBy, weighStretch } from "./weigh.ts";

export type WeighJob = { readonly game: GameRef; readonly state: GameState; readonly stretch: Stretch; readonly by: readonly Trial[] };
export const weighJob = async ({ game, state, stretch, by }: WeighJob): Promise<readonly TrialResult[]> => weighStretch(await loadGame(game), state, stretch, by);

/** Fights a thread is given at a time: few, for one fight may last as long as ten others. */
const AT_A_TIME = 4;

/** `ref` is where a thread finds `game`, which must be the same one: a game with anything laid over it is weighed by `weighChoice`. `those`: the fights it is tried in, in place of those that can still come. */
export async function weighWide(game: Game, ref: GameRef, state: GameState, those?: readonly Trial[], workers = Math.min(defaultWorkers(), fastCores())): Promise<readonly Tried[]> {
  if (!canWeigh(game, state)) return [];
  const by = evenFights(game, state, those);
  return weighChoiceBy(game, state, by, async (asked) => {
    const parts = asked.flatMap(({ which, from, to }, i) => Array.from({ length: Math.ceil((to - from) / AT_A_TIME) }, (_, k) => ({ i, stretch: { which, from: from + k * AT_A_TIME, to: Math.min(to, from + (k + 1) * AT_A_TIME) } })));
    const got = await runJobs("weigh", parts.map(({ stretch }) => ({ game: ref, state, stretch, by })), workers);
    return asked.map((_, i) => parts.flatMap((part, k) => (part.i === i ? got[k]! : [])));
  });
}
