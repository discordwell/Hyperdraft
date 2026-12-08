// The owner's clipped side button (2026-12-06, BRIEF 5.12: "The side button to move on sometimes was clipped."), on a
// page drawn on the shell (facts version 2): on a fight at 1024 by 768, the control that moves the game on pushed so
// half of it stands past the window's right edge.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1024x768";

const plant: Plant = {
  id: "screen.v2-clipped-move-on",
  rows: ["L140"],
  what: "a shell page's move-on control half past the window's right edge on a fight at 1024 by 768",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const c = page.controls.find((x) => x.moveOn !== null && !x.disabled);
    if (c === undefined) throw new Error("the v2 base fight has no enabled move-on control");
    c.box.x = page.page.window.w - c.box.w / 2;
    c.seen = { x: c.box.x, y: c.box.y, w: c.box.w / 2, h: c.box.h };
    c.clip = "window";
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
