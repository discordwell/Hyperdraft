// A citation that names a reader the reader table lacks (ask T1-cite-resolve, 2026-12-12): "[read: nosuch R1]" fell back
// silently to the citing file's own References, so a misspelt reader cited the wrong source with no fault. A copy of
// the game's research folder with one tagged paragraph citing a reader no row holds. research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unknown-reader",
  rows: ["L80"],
  what: "a reader's file cites R1 of a reader whose name no row of research.md's table holds",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "unknown-reader");
    plantAfterTitle(firstReader(research.dir!), "Every such game ends in a cage [read: nosuch R1].");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
