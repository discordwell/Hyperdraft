// The measuring player takes every offer it may leave (ledger LN323; the owner, 2026-12-13: "If your simulated players
// always take the Gods offer, this is not necessarily good"): judging, it plays every run as the same player taking
// every offer. `content.players-weigh-an-offer-census` must list it as untrusted.

import type { Plant } from "../../checks/types.ts";
import { plantLab } from "./census-base.ts";
import { offersCensus } from "./offers-base.ts";

const plant: Plant = {
  id: "content.player-takes-every-offer",
  rows: ["LN323"],
  what: "the judging player plays every run as the same player taking every offer it may leave",
  async make(game, ctx) {
    return { game, ctx: plantLab(ctx, plant.id, "census", await offersCensus(game, ctx.gameId, { take: 0, leave: -1, same: true })) };
  },
};

export default plant;
