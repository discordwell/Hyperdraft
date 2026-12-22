// A hold that picks the card: in WebKit a finger's hold on the reward's Strike takes it. `screen.right-click-shows-
// upgrades` must fail it.

import type { Plant } from "../../checks/types.ts";
import { PACK_GAME, plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.hold-picks-card",
  rows: ["LN528"],
  what: "a finger's hold on a card offered that picks it",
  async make(_game, ctx) {
    return {
      game: PACK_GAME,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[2]!.spots.find((s) => s.walk === "upgrades")!.faults = [{ rule: 7, at: 'pick "Scaffold Strike"', what: "a hold to read its upgrades picked the card", code: "screen.upgrades-hold-picks" } as never];
      }),
    };
  },
};

export default plant;
