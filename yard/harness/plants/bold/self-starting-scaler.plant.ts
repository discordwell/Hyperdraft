// A self-starting scaler (BRIEF 5.24: "the card that gets more powerful when you just place it at the end"): one of the
// sound result's arranged scalers clears the growth line with the starter alone. (Until HP-A it cleared the line among
// filler; a scaler the pool's cards start is `bold.pool-fed` now, planted by `bold.starts-on-some-hands`.)

import type { Plant } from "../../checks/types.ts";
import { TARGETS } from "../../targets.ts";
import { plantRoutes, reading, soundRoutes } from "./routes-base.ts";

const plant: Plant = {
  id: "bold.self-starting-scaler",
  rows: ["L124", "B5.24-routes"],
  what: "a scaler clears the growth line with the starter alone, with nothing arranged",
  async make(game, ctx) {
    const f = soundRoutes(game, ctx.gameId);
    const line = TARGETS["routes.line"].value;
    const reads = f.result.reads.map((r) => (r.scaler.id === f.a ? { ...r, alone: reading(line * 1.5) } : r));
    return { game, ctx: plantRoutes(ctx, plant.id, { ...f.result, reads }) };
  },
};

export default plant;
