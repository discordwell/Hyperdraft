// A name the story proposes that no one searched (gap HW-7, 2026-12-13): the fourth game's story named a hand "Bob
// Wire", a comic's character and a song, and only a referee reading by hand found it. The fixture's research folder,
// and story names where one is searched and judged and one, "Bob Wire", is in no row. research.names-searched must fail
// it, and pass the other.

import type { Plant } from "../../checks/types.ts";
import { FIXTURE, type ResearchCtx } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unsearched-name",
  rows: [],
  what: "the bible names a hand \"Bob Wire\", which no row of names/searched.json holds, beside the searched working title",
  async make(game, ctx) {
    const names = [
      { where: "yard/games/planted/game.json title", text: "Orbit Keeper" },
      { where: "yard/games/planted/bible/story.ts cast[2].name", text: "Bob Wire" },
    ];
    const planted: ResearchCtx = { ...ctx, research: { dir: FIXTURE, names } };
    return { game, ctx: planted };
  },
};

export default plant;
