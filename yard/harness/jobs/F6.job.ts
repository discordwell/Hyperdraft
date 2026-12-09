// F6's measuring job (DESIGN 2.2's F6 row: "the frozen-seed scorecard; held-out players; the before-and-after reading";
// "`pnpm full` once"; gate "every gating check at one head"; harness/stages/F6.md "The job"): at one head, each once,
// every lane's loop, every gating check of every stage, the frozen-seed scorecard and the grade (`yard status --for
// final`, DESIGN 2.8: every band of the tuning stage's one frozen reading, drawing no seed), the build, and the whole
// game in a real browser (head.ts).
//
// Refused by name, in the bill and the result: the before-and-after reading (model players: the breakers play it,
// which a job does not start).
//
//   pnpm yard job F6 --game <id> --round <n> --out <file>

import type { JobCtx, Lack } from "../cmd/job.ts";
import { type JobGame, jobGame } from "./common.ts";
import { buildStep, fullStep, headJob, loopSteps } from "./head.ts";

/** The parts of the integration the job refuses by name, which the one-head gate lists and does not fail. */
export const INTEGRATION_LACKS: readonly Lack[] = [
  { part: "the before-and-after reading: the build before tuning and after, played blind by the breakers", tool: "model players, which a job does not start: the stage's play part runs them" },
];

/** `runs`: where the check's verdicts go, the run's own folder when the job knows it, else beside the chunk. */
export function integrationJob(g: JobGame, runs: string | null): Record<string, unknown> {
  const id = g.m.id;
  const checks = { id: "checks", what: "every gating check of every stage (`yard check --all`)", cmd: [process.execPath, "harness/bin/yard.ts", "check", "--all", "--game", id, "--runs", runs ?? "{out}.runs", "--workers", "{workers}"], seconds: 600 * 4 };
  // The scorecard reads the run's state and its tuning stage's verdicts: the run's own folder, which a job without one
  // (a test's) has not.
  const scorecard = { id: "scorecard", what: "the grade and the frozen-seed scorecard (`yard status --for final`)", cmd: [process.execPath, "harness/bin/yard.ts", "status", "--for", "final", "--game", id, ...(runs === null ? [] : ["--runs", runs]), "--json", "{out}.scorecard.json"], seconds: 30 };
  return headJob({
    what: `the integration of ${id} at one head`,
    steps: [...loopSteps(id, g.client), checks, scorecard, ...(g.client ? [buildStep(id), fullStep(id, "F6")] : [])],
    lacks: INTEGRATION_LACKS,
  });
}

export async function job(ctx: JobCtx): Promise<Record<string, unknown>> {
  return integrationJob(await jobGame(ctx.game), ctx.runs ?? null);
}
