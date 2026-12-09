// A control drawn to take an action the state does not allow (the second game's slice, 2026-12-09: a laid card drawn
// as a lift no rule allowed did nothing when pressed, and every check passed): on the first game's exhaust choice at
// 1280 by 720, an enabled control's action key turned to one that is not legal there.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { truthBase } from "./truth-base.ts";

const plant: Plant = {
  id: "screen.truth-dead-control",
  rows: ["L140"],
  what: "an enabled control that takes an action that is not legal, on a choice at 1280 by 720",
  async make(game, ctx) {
    const { frame, page } = truthBase();
    const control = page.controls.find((c) => c.attrs["action-key"] !== undefined && c.shown && !c.disabled && !c.inert);
    if (control === undefined) throw new Error("the base choice draws no enabled control with an action");
    control.attrs["action-key"] = "lift:planted";
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
