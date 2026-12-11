// A fight harder to read (ask T6-video-bar; LN24: the frame is "never a cost to reading the fight"): the dressed fight
// with its line said over the stage moved down onto the enemy's intent. `screen.dress` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { dressedFight } from "./dress-base.ts";

const plant: Plant = {
  id: "screen.caption-over",
  rows: ["L61-dress"],
  what: "a line said over the stage that stands on an enemy's intent",
  async make(game, ctx) {
    const f = dressedFight("plant/caption-over", (page) => {
      const intent = page.intents[0];
      const caption = page.captions[0];
      if (intent === undefined || caption === undefined) throw new Error("the dressed fight has no intent or no caption");
      caption.box = { x: intent.box.x - 40, y: intent.box.y - 4, w: 320, h: 30 };
      caption.over = [`intent:${intent.of}`];
    });
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
