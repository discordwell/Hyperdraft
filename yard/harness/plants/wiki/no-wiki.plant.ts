// A game that ships no wiki (the owner, 2026-12-03: every game ships a manual and a hosted wiki of its cards, enemies and
// exact mechanics): its manifest names no wiki module. `wiki.pages` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { WikiCtx } from "../../checks/wiki/pages.check.ts";

const plant: Plant = {
  id: "wiki.no-wiki",
  rows: ["L51"],
  what: "a game whose manifest names no wiki",
  async make(game, ctx) {
    const planted: WikiCtx = { ...ctx, wiki: null, plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
