// A citation of a repository file that does not exist (ask T1-cite-resolve, 2026-12-12): a path cited with no R id,
// "[read: docs/yard/research/no-such-file.md section 6]", was never checked for its file. A copy of the game's research
// folder with one tagged paragraph citing such a path. research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.missing-cited-file",
  rows: ["L80"],
  what: "a reader's file cites a section of a repository file that does not exist",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "missing-cited-file");
    plantAfterTitle(firstReader(research.dir!), "Every such game ends in a cage [read: docs/yard/research/no-such-file.md section 6].");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
