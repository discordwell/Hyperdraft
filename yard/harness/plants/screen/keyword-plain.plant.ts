// One sentence drawn plain: the word Block on the fight with no mark round it. `screen.keyword-marked` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.keyword-plain",
  rows: ["LN473"],
  what: "a fight page whose words say Block once with no mark",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.frames[0]!.marks.sentences.push({ text: "Gain 3 Block and draw a card.", marks: [], within: null, region: "hand" });
      }),
    };
  },
};

export default plant;
