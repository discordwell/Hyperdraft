// F6's measuring job (DESIGN 2.2's F6 row: "the frozen-seed scorecard; held-out players; the before-and-after reading";
// "`pnpm full` once"; gate "every gating check at one head"; harness/stages/F6.md "The job"): at one head, each once,
// every lane's loop, every gating check of every stage, the build, and the whole game in a real browser (head.ts).
//
// Refused by name, in the bill and the result: the frozen-seed scorecard (no command prints every band from the tuning
// stage's one frozen reading: `yard status --for final` of DESIGN 2.8 is not built), and the before-and-after reading
// (model players: the breakers play it, which a job does not start).
//
//   pnpm yard job F6 --game <id> --round <n> --out <file>

import type { JobCtx } from "../cmd/job.ts";
import { type JobGame, jobGame } from "./common.ts";
import { buildStep, fullStep, headJob, loopSteps } from "./head.ts";

/** `runs`: where the check's verdicts go, the run's own folder when the job knows it, else beside the chunk. */
export function integrationJob(g: JobGame, runs: string | null): Record<string, unknown> {
  const id = g.m.id;
  const checks = { id: "checks", what: "every gating check of every stage (`yard check --all`)", cmd: [process.execPath, "harness/bin/yard.ts", "check", "--all", "--game", id, "--runs", runs ?? "{out}.runs", "--workers", "{workers}"], seconds: 600 * 4 };
  return headJob({
    what: `the integration of ${id} at one head`,
    steps: [...loopSteps(id, g.client), checks, ...(g.client ? [buildStep(id), fullStep(id, "F6")] : [])],
    lacks: [
      { part: "the frozen-seed scorecard: every band with its value, from the tuning stage's one frozen reading", tool: "a scorecard command (`yard status --for final`, DESIGN 2.8), which is not built" },
      { part: "the before-and-after reading: the build before tuning and after, played blind by the breakers", tool: "model players, which a job does not start: the stage's play part runs them" },
    ],
  });
}

export async function job(ctx: JobCtx): Promise<Record<string, unknown>> {
  return integrationJob(await jobGame(ctx.game), ctx.runs ?? null);
}
