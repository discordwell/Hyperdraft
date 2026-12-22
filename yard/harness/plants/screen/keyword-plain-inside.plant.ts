// A term drawn plain inside an explanation and marked everywhere at rest (the verifier's K2, harness-words r1): the
// Bell's explanation says Block with no mark round it. `screen.keyword-marked` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.keyword-plain-inside",
  rows: ["LN473"],
  what: "a held explanation whose words say Block with no mark",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        const bell = x.ways[0]!.spots.find((s) => s.walk === "show" && s.spot.name === "Bell")!;
        bell.words = [{ text: "Ring it: gain 3 Block.", marks: [], within: "r:bell", region: null, open: "explanation", explains: "Bell" }];
      }),
    };
  },
};

export default plant;
