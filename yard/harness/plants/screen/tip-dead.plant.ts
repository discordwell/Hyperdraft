// An anchor of words with no mark whose explanation never shows (the verifier's H5, harness-words r1): a hover on the
// status chip Shaken shows nothing. `screen.hover-tooltip-click-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.tip-dead",
  rows: ["LN496"],
  what: "an unmarked chip whose hover shows nothing",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const shaken = x.ways[0]!.spots.find((s) => s.walk === "tip")!;
        shaken.faults = [{ rule: 1, at: 'tip "Shaken"', what: "resting the mouse on it showed no explanation" }];
      }),
    };
  },
};

export default plant;
