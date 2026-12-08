// A label cut inside its own control, on a page drawn on the shell (facts version 2): on a fight at 1440 by 900, the
// control that moves the game on stands whole inside the window and its words are cut by its own box ("END T" for END
// TURN). The X5 check (2026-12-08) drew exactly this on the stub and every screen check passed it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-label-cut",
  rows: ["L140"],
  what: "a shell page's move-on control whole in the window with its words cut by its own box, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const c = page.controls.find((x) => x.moveOn !== null && !x.disabled) as (Mutable<FrameFactsV2>["controls"][number] & { labelCut?: boolean }) | undefined;
    if (c === undefined) throw new Error("the v2 base fight has no enabled move-on control");
    c.labelCut = true;
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
