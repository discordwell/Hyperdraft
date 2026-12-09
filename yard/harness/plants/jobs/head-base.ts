// What the one-head gate's plants start from: a sound result of a one-head job (harness/jobs/head.ts), built from the
// job the stage defines for the game now (one-head.check.ts `jobShape`): every step green at one head, the head and the
// tree the gate reads in the plant's root (harness/jobs/tree.ts), every variant's runs ended, signed as the job runner
// signs. A plant changes one thing and writes it as the game's result in a runs folder of its own
// (players/job-base.ts `plantResult`, under the root's ignored loops/.cache, so the plant leaves the tree as it was).

import type { Ctx, Game } from "../../checks/types.ts";
import type { JobCtx, JobResult } from "../../checks/players/job-result.ts";
import type { HeadRecord, OneHeadStage } from "../../checks/jobs/one-head.check.ts";
import { jobShape } from "../../checks/jobs/one-head.check.ts";
import { plantResult } from "../players/job-base.ts";
import { signedResult } from "../../cmd/job.ts";
import { keyFile } from "../../readers/sign.ts";
import { readTree } from "../../jobs/tree.ts";

/** A game with two variants, the base first, for a plant on the variants' job. */
export const withVariants = (game: Game): Game => ({
  ...game,
  tunings: { base: game.content, list: [{ name: "base", title: "Base", about: "The game as tuned.", sets: {} }, { name: "bolder", title: "Bolder", about: "One step bolder.", sets: {} }] },
});

/** A finished job's result at one head, every step green; `change` edits the record before it is written. */
export async function soundHead(game: Game, ctx: Ctx, stage: OneHeadStage, change: (r: HeadRecord) => HeadRecord = (r) => r): Promise<JobResult> {
  const shape = await jobShape(stage, ctx.gameId, game);
  if ("why" in shape) throw new Error(`no ${stage} job for ${ctx.gameId}: ${shape.why}`);
  const now = readTree(ctx.root);
  const rec: HeadRecord = {
    head: now.commit,
    tree: now.tree,
    oneHead: true,
    green: true,
    steps: shape.steps.map((step) => ({ step, what: step, green: true, code: 0, seconds: 1, failed: [], tail: [] })),
    measured: shape.measured.map((chunk) => ({ chunk, what: chunk, kept: { runs: shape.variantRuns, won: 4, capped: 0 } })),
  };
  return { job: { stage, round: 1, game: ctx.gameId, complete: true, bill: { fixed: shape.steps.length + shape.measured.length }, ...(shape.known.length > 0 ? { lacks: shape.known } : {}) }, measured: change(rec) };
}

/** A result as the job runner writes it: signed with the machine's key of the root. */
export const signed = (ctx: Ctx, r: JobResult): JobResult => signedResult(keyFile(ctx.root), r as Record<string, unknown>) as JobResult;

/** Writes a one-head result as the game's, signed, for the plant, read at its stage. */
export async function plantHead(game: Game, ctx: Ctx, plant: string, stage: OneHeadStage, change?: (r: HeadRecord) => HeadRecord, lacks?: (known: NonNullable<NonNullable<JobResult["job"]>["lacks"]>) => NonNullable<NonNullable<JobResult["job"]>["lacks"]>): Promise<JobCtx> {
  const r = await soundHead(game, ctx, stage, change);
  const job = lacks === undefined ? r.job! : { ...r.job!, lacks: lacks(r.job!.lacks ?? []) };
  return plantResult(ctx, plant, stage, signed(ctx, { ...r, job }));
}
