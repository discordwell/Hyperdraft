// An offer whose right click shows nothing: the reward's Strike holds no explanation. `screen.right-click-shows-
// upgrades` must fail it.

import type { Plant } from "../../checks/types.ts";
import { PACK_GAME, plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.offer-shows-nothing",
  rows: ["LN528"],
  what: "a card offered whose right click shows nothing",
  async make(_game, ctx) {
    return {
      game: PACK_GAME,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const s = x.ways[0]!.spots.find((s) => s.walk === "upgrades")!;
        s.faults = [{ rule: 7, at: 'pick "Scaffold Strike"', what: "a right click held no explanation" }];
        delete s.upgrades;
      }),
    };
  },
};

export default plant;
