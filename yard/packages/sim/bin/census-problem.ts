// What each problem of the fire census is (coverage.ts), for the check that reads its file
// (harness/checks/content/fire-census.check.ts): a throw, an action offered and refused, a screen with no action and a run
// that cannot end leave a game unplayable; `broken`, any other invariant, and `long`, a run a weak player did not finish,
// do not.

import type { Difficulty, Game } from "@yard/core";
import { InvariantError } from "../src/index.ts";
import { walkRun } from "./walk-run.ts";

export type ProblemKind = "crash" | "refused" | "stuck" | "no-end" | "broken" | "long";
export type Problem = { readonly what: string; readonly seed: number; readonly message: string; readonly kind: ProblemKind };

/** An invariant's kind is read off its words (src/bot.ts `tier0Step`), since a change to that file sends every measure cold. */
export function problemOf(err: unknown): Pick<Problem, "message" | "kind"> {
  if (!(err instanceof InvariantError)) return { message: String((err as Error).stack ?? err), kind: "crash" };
  const kind = /^legal action .* was rejected$/.test(err.message) ? "refused" : /^no legal action on the /.test(err.message) ? "stuck" : "broken";
  return { message: `invariant: ${err.message}`, kind };
}

/** What a run cut at the census's cap is: walked again as it was played, with a searching player to judge its long fights. */
export function cappedKind(game: Game, player: "random" | "greedy", seed: number, difficulty: Difficulty): ProblemKind {
  return walkRun(game, { arm: "real", player, difficulty, seed, variant: null }).finding?.kind === "no-end" ? "no-end" : "long";
}
