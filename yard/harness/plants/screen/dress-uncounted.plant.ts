// A dress word the counter skips (ask T6-video-bar: a word shown at rest counts toward the words at rest): the dressed
// fight with a dress item's word filed as a tooltip's, so the words at rest leave it out. `screen.dress` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { dressedFight } from "./dress-base.ts";

const plant: Plant = {
  id: "screen.dress-uncounted",
  rows: ["L61-dress"],
  what: "a dress item whose word is filed as a tooltip's, which the words at rest do not count",
  async make(game, ctx) {
    const f = dressedFight("plant/dress-uncounted", (page) => {
      const d = page.dress.find((x) => x.part === "item");
      if (d === undefined) throw new Error("the dressed fight has no dress item");
      d.kinds = ["tooltip"];
    });
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
