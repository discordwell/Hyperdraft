// An unsettled entry named in a bible: the fixture's entries file marks XQ-173 unsettled, and a story line names it
// beside XQ-049, which the file marks usable. The entries checks must list (and at the integration fail) XQ-173 only.

import type { Plant } from "../../checks/types.ts";
import { FIXTURE, type ResearchCtx } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unsettled-entry",
  rows: [],
  what: "a bible's line names XQ-173, an entry the game's entries file marks unsettled, beside XQ-049, which it marks usable",
  async make(game, ctx) {
    const words = [{ where: "yard/games/planted/bible/story.ts:7", text: "The vault holds XQ-049, and XQ-173 waits behind the door." }];
    const planted: ResearchCtx = { ...ctx, research: { dir: FIXTURE, words } };
    return { game, ctx: planted };
  },
};

export default plant;
