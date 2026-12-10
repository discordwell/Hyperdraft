// Two routes that are one (BRIEF 5.24, "more than one way"): the sound result's two arranged scalers need the same
// partner, so they are one route and the pool has fewer than `routes.count`.

import type { Plant } from "../../checks/types.ts";
import { plantRoutes, soundRoutes } from "./routes-base.ts";

const plant: Plant = {
  id: "bold.two-routes-one",
  rows: ["B5.24-routes", "L122"],
  what: "two arranged routes that need the same partners: one way, counted twice",
  async make(game, ctx) {
    const f = soundRoutes(game, ctx.gameId);
    const reads = f.result.reads.map((r) => (r.scaler.id === f.b ? { ...r, partners: { ...r.partners, cards: [f.pa] } } : r));
    return { game, ctx: plantRoutes(ctx, plant.id, { ...f.result, reads }) };
  },
};

export default plant;
