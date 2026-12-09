// A status the state holds and the page does not draw, on a page drawn on the shell (the second game's slice,
// 2026-12-09: a figure's status chips dropped from its plate passed every check): on the contract page's fight at 1440
// by 900, whose game holds its figures, the first status chip left out.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-truth-status-dropped",
  rows: ["L74"],
  what: "a shell page's status chip the state holds left undrawn, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    if (page.statuses.length === 0) throw new Error("the v2 base fight draws no status");
    page.statuses.splice(0, 1);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
