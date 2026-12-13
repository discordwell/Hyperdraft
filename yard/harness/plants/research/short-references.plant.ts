// One reference short: a copy of the game's research folder whose list and measured references are cut to one fewer
// than the limit research.references asks (39 of 40), as refs.py measure would write them. research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, asMeasured, plantedCopy } from "../../checks/research/run.ts";
import { LIMITS } from "../../targets.ts";

const plant: Plant = {
  id: "research.short-references",
  rows: ["L32"],
  what: "the measured references are one fewer than the research stage measures",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "short");
    asMeasured(research.dir!, LIMITS["research.references"].value - 1);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
