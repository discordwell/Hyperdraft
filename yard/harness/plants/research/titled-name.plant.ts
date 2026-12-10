// A name that is the title of a work the research says the game must not take (ask T2-entry-titles, the third game's
// story stage, 2026-12-10: a draft's villain, "the Doorman", was the title of an entry of the wiki the game draws on,
// and passed every names check). The fixture's research keeps the titles it read (titles/index.json); a bible's cast
// names "the Doorman" beside "the Doorman's Key", which only holds a title's word. The names checks must list (and at
// the integration fail) the first, naming the title and where it is from, and pass the second.

import type { Plant } from "../../checks/types.ts";
import { FIXTURE, type ResearchCtx } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.titled-name",
  rows: [],
  what: "a bible's cast names \"the Doorman\", the title of a work on the research's list, beside \"the Doorman's Key\"",
  async make(game, ctx) {
    const names = [
      { where: "yard/games/planted/bible/story.ts cast[1].name", text: "the Doorman" },
      { where: "yard/games/planted/bible/story.ts cast[2].name", text: "the Doorman's Key" },
    ];
    const planted: ResearchCtx = { ...ctx, research: { dir: FIXTURE, words: [], names } };
    return { game, ctx: planted };
  },
};

export default plant;
