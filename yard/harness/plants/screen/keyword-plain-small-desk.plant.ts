// A term marked at the desk's full size and drawn plain at a smaller desk size (the verifier's K5, harness-words r3):
// the hand's "Gain 5 Block." at 1024 by 768 with no mark. `screen.keyword-marked` must fail it.

import type { Plant } from "../../checks/types.ts";
import { FIGHT, plantExplainRoot } from "./explain-base.ts";

const plant: Plant = {
  id: "screen.keyword-plain-small-desk",
  rows: ["LN473"],
  what: "a term drawn plain at a smaller desk size",
  async make(game, ctx) {
    return {
      game,
      ctx: plantExplainRoot(ctx, plant.id, (x) => {
        x.words = [{ size: "1024x768", form: "desk", frames: [{ frame: FIGHT, sentences: [{ text: "Gain 5 Block.", marks: [], within: null, region: "hand" }] }] }];
      }),
    };
  },
};

export default plant;
