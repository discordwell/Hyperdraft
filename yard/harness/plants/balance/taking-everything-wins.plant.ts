// Taking every offer beats judging each (ledger LN324; the owner, 2026-12-13: "taking everything as being the worst way
// to play is like a player should use judgment. This is good game design."): the same player taking every offer it may
// leave scores two fights a run more than judging, on the same seeds. `balance.taking-everything-loses` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantLab } from "../content/census-base.ts";
import { offersCensus } from "../content/offers-base.ts";

const plant: Plant = {
  id: "balance.taking-everything-wins",
  rows: ["LN324"],
  what: "the same player taking every offer it may leave scores two fights a run more than judging",
  async make(game, ctx) {
    return { game, ctx: plantLab(ctx, plant.id, "census", await offersCensus(game, ctx.gameId, { take: 2, leave: -1 })) };
  },
};

export default plant;
