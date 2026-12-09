// A5's measuring job (DESIGN 2.2's A5 row, 4.4; harness/stages/A5.md "The job"): the ladder on the hard setting, on
// confirm seeds, for the first act: random, greedy, the one-turn search, the search with this game's leaf and its fitted
// drafter, and that with rollouts. It writes each rung's results and where the top rung's runs die (ladder.ts). The
// game's own data: its manifest and pack, and the run policy the pilot stage fitted (`players/run-policy.json`). The
// lab, the strategy file, the certificate's other tests and the ablation are the stage's seat's, after the job.
//
//   pnpm yard job A5 --game <id> --round <n> --out <file>     (advance prints the line; it runs in the lane's yard/)

import type { JobCtx } from "../cmd/job.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { ladderJob } from "./ladder.ts";

export function job(ctx: JobCtx): Record<string, unknown> {
  return ladderJob(readManifest(ctx.game), { what: "the ladder for the first act (runs are whole; the result says which acts each rung reached)" });
}
