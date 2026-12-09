// The owner's clipped side button (2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped."): on a
// turn's start at 1024 by 768, END TURN pushed so half of it stands past the window's right edge.

import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";

export const SIZE = "1024x768";

const plant: Plant = {
  id: "screen.clipped-move-on",
  rows: ["L140"],
  what: "END TURN half past the window's right edge on a turn's start at 1024 by 768",
  async make(game, ctx) {
    const f = baseFrame("turnStart");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    const end = page.controls.find((c) => c.moveOn === "end-turn");
    if (end === undefined) throw new Error("the base turn has no END TURN");
    const w = page.page.window.w;
    end.box.x = w - end.box.w / 2;
    end.seen = { x: end.box.x, y: end.box.y, w: end.box.w / 2, h: end.box.h };
    end.clip = "window";
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
