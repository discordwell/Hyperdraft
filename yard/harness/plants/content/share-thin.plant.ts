// A thin core mechanic (row LN177; the owner: "the mechanics kind of need more cards and more depth"): the fixture's heat,
// its core mechanic, with one card of the pool that makes it where the fixture has six. `content.core-share` must fail it.

import type { Plant } from "../../checks/types.ts";
import { HEAT, stokers, withWatch } from "./counts-base.ts";

const plant: Plant = {
  id: "content.share-thin",
  rows: ["LN177"],
  what: "the core mechanic heat with one card that makes it and none that pays it",
  async make(game, ctx) {
    return { game: withWatch(game, [HEAT], ["heat"], stokers("heat", 1)), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
