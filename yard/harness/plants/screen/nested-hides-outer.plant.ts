// A word's explanation that takes the place of the one it stands in on a desk (the verifier's N4, harness-words r3):
// as level 2 opens, level 1 goes out of sight. `screen.nested-explanations-click-to-wiki` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.nested-hides-outer",
  rows: ["LN537"],
  what: "level 1 hidden as level 2 opens on a desk",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const bell = x.ways[0]!.spots.find((s) => s.walk === "nested")!;
        bell.faults = [{ rule: 3, at: 'thing "Bell"', what: "level 1 went out of sight as level 2 opened beside it" }];
      }),
    };
  },
};

export default plant;
