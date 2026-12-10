// A name on the list of what belongs to one work, in a bible's line: the fixture's research folder, and a story line
// that sells "Wurm Games" tickets beside one where the fixture hero's own word, "the keeper", stands. The names checks
// must list (and at the integration fail) the first, with its row's use instead, and pass the second.

import type { Plant } from "../../checks/types.ts";
import { FIXTURE, type ResearchCtx } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.listed-name",
  rows: [],
  what: "a bible's line names \"Wurm Games\", a real company's show on the list, beside a line with the hero's own word",
  async make(game, ctx) {
    const words = [
      { where: "yard/games/planted/bible/story.ts:3", text: "The keeper locks the clerk in a cage." },
      { where: "yard/games/planted/bible/story.ts:4", text: "Tonight the keeper sells tickets to WURM GAMES." },
    ];
    const planted: ResearchCtx = { ...ctx, research: { dir: FIXTURE, words } };
    return { game, ctx: planted };
  },
};

export default plant;
