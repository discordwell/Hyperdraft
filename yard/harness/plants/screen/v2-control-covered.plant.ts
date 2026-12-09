// A control partly under another (the X5 check, 2026-12-08: a scratch game's choice buttons ran under UNDO, and every
// screen check passed it), on a page drawn on the shell (facts version 2): on the base fight at 1440 by 900, the
// button that ends the turn moved so its right end stands under UNDO, its corners there hit by UNDO.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-control-covered",
  rows: ["L140"],
  what: "the button that ends the turn with its right end under UNDO, on a shell page's fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const undo = page.controls.find((c) => c.attrs["control"] === "undo");
    const button = page.controls.find((c) => c.kind === "button" && c !== undo && c.shown);
    if (undo === undefined || button === undefined) throw new Error("the v2 base fight has no UNDO or no other button");
    button.box.x = undo.box.x - button.box.w / 2;
    button.box.y = undo.box.y;
    button.coveredBy = [{ tag: "button", region: null, label: "UNDO", control: undo.i, veil: false, overlay: null }];
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
