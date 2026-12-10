// A claim with no tag in a reader's file: a copy of the game's research folder (the fixture's, for a game with none)
// with one untagged paragraph after its first reader's title. research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.untagged-claim",
  rows: ["L80"],
  what: "a reader's file holds a claim with no tag: \"Nine of ten such games end in a cage.\"",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "untagged");
    plantAfterTitle(firstReader(research.dir!), "Nine of ten such games end in a cage.");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
