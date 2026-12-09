// F2's measuring job (DESIGN 2.2's F2 row: "as A5, ... the certificate on the whole run"; harness/stages/F2.md "The
// job"): the ladder over the whole run on the hard setting, on confirm seeds, and where the top rung's runs die, act by
// act (ladder.ts). The same rungs as A5's, read from the game's own data.
//
//   pnpm yard job F2 --game <id> --round <n> --out <file>

import type { JobCtx } from "../cmd/job.ts";
import { readManifest } from "../../packages/core/node/manifest.ts";
import { ladderJob } from "./ladder.ts";

export function job(ctx: JobCtx): Record<string, unknown> {
  return ladderJob(readManifest(ctx.game), { what: "the ladder over the whole run, with where the top rung dies act by act" });
}
