// An entry the game's entries file does not hold, named in a bible: XQ-5000. The entries checks must list (and at
// the integration fail) it as not in the file.

import type { Plant } from "../../checks/types.ts";
import { FIXTURE, type ResearchCtx } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unknown-entry",
  rows: [],
  what: "a bible's line names XQ-5000, an entry the game's entries file does not hold",
  async make(game, ctx) {
    const words = [{ where: "yard/games/planted/bible/story.ts:9", text: "Last came XQ-5000, which nobody had read." }];
    const planted: ResearchCtx = { ...ctx, research: { dir: FIXTURE, words } };
    return { game, ctx: planted };
  },
};

export default plant;
