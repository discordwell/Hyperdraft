// A second form of the clipped button: inside the window, but cut in half by the panel around it (a frame that clips
// its overflow), on a turn's start at 1440 by 900. The window alone would not show it.

import type { Plant } from "../../checks/types.ts";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.clipped-by-frame",
  rows: ["L140"],
  what: "END TURN cut in half by its panel on a turn's start at 1440 by 900, inside the window",
  async make(game, ctx) {
    const f = baseFrame("turnStart");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    const end = page.controls.find((c) => c.moveOn === "end-turn");
    if (end === undefined) throw new Error("the base turn has no END TURN");
    end.seen = { x: end.box.x, y: end.box.y, w: end.box.w, h: end.box.h / 2 };
    end.clip = "ancestor";
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
