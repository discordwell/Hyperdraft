// An explanation that closes when the pointer leaves its anchor: the right click's hold lets go. `screen.right-click-
// holds-the-explanation` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.hold-lets-go",
  rows: ["LN536"],
  what: "an explanation that closes when the pointer leaves its anchor",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "hold" && s.spot.name === "Block")!.faults = [{ rule: 2, at: 'word "Block"', what: "its held explanation closed as the mouse rested elsewhere" }];
      }),
    };
  },
};

export default plant;
