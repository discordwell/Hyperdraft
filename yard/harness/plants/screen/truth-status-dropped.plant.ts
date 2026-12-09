// A status the state holds and the page does not draw (the second game's slice, 2026-12-09: an enemy's status chips
// dropped from its plate passed every check): on the first game's exhaust choice at 1280 by 720, the first status chip
// left out of the page.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { truthBase } from "./truth-base.ts";

const plant: Plant = {
  id: "screen.truth-status-dropped",
  rows: ["L74"],
  what: "a status the state holds left undrawn under its figure, on a choice at 1280 by 720",
  async make(game, ctx) {
    const { frame, page } = truthBase();
    if (page.statuses.length === 0) throw new Error("the base choice draws no status");
    page.statuses.splice(0, 1);
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
