// A control drawn to take an action the state does not allow, on a page drawn on the shell (the second game's slice,
// 2026-12-09: a laid card drawn as a lift no rule allowed did nothing when pressed, and every check passed): on the
// contract page's fight at 1440 by 900, its enabled control's action key turned to one that is not legal.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-truth-dead-control",
  rows: ["L140"],
  what: "a shell page's enabled control that takes an action that is not legal, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const control = page.controls.find((c) => c.attrs["action-key"] !== undefined && c.shown && !c.disabled);
    if (control === undefined) throw new Error("the v2 base fight draws no enabled control with an action");
    control.attrs["action-key"] = "lift:planted";
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
