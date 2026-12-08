// A disabled control with no visible cause (L100, the owner 2026-12-06: "One energy cost and then my turn is over."):
// on a turn's start at 1280 by 720, with no choice pending, END TURN disabled and its reason only in its tooltip.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1280x720";

const plant: Plant = {
  id: "screen.no-visible-cause",
  rows: ["L100"],
  what: "END TURN disabled on a turn's start at 1280 by 720, with no choice pending and the reason only on hover",
  async make(game, ctx) {
    const f = baseFrame("turnStart");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    const end = page.controls.find((c) => c.moveOn === "end-turn");
    if (end === undefined) throw new Error("the base turn has no END TURN");
    end.disabled = true;
    end.why = ["hover: Finish the choice first."];
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
