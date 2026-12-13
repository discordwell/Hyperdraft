// A tag bare of what it rests on (ask T1-tags-bare, 2026-12-13): "[counted]" with nothing after it let a figure sit on
// the wrong population. A copy of the game's research folder with one claim so tagged after its first reader's title.
// research.tags must fail it.

import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, firstReader, plantAfterTitle, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.bare-tag",
  rows: ["L80"],
  what: "a reader's file counts a share with a bare [counted]: \"Nine of ten such games end in a cage [counted].\"",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "bare-tag");
    plantAfterTitle(firstReader(research.dir!), "Nine of ten such games end in a cage [counted].");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
