// A citation to a row its reader's References table lacks: a copy of the game's research folder with one tagged
// paragraph citing R9999 after its first reader's title. research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unresolved-citation",
  rows: ["L80"],
  what: "a reader's file cites R9999, a row its References table lacks",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "unresolved");
    plantAfterTitle(firstReader(research.dir!), "Every such game ends in a cage [read R9999].");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
