// A term with its popout off: resting the mouse on the word Block shows nothing. `screen.hover-tooltip-click-wiki`
// must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.popout-off",
  rows: ["LN496"],
  what: "a term whose popout a hover never opens",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.ways[0]!.spots.find((s) => s.walk === "show" && s.spot.name === "Block")!.faults = [{ rule: 1, at: 'word "Block"', what: "resting the mouse on it showed no explanation" }];
      }),
    };
  },
};

export default plant;
