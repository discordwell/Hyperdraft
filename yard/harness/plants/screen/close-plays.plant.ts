// A closing click that plays a card: the click outside the held explanation closes it and moves the game.
// `screen.right-click-holds-the-explanation` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.close-plays",
  rows: ["LN536"],
  what: "a click outside a held explanation that plays a card",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "hold" && s.spot.name === "Bell")!.faults = [{ rule: 5, at: 'thing "Bell"', what: "a click outside did more than close the chain" }];
      }),
    };
  },
};

export default plant;
