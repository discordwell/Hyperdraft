// A scaler the pool's own cards start on some hands (HP-A; the second game's T3 r4 referee, finding 1: its starter's
// scaler read arranged at the tool's seed and self-starting at four seeds of twelve, because the pool's common cards feed
// its count). Pooled, its hands read under the growth line, so the old reading passed it; but 8 of its 24 hands take it
// over the line by themselves, a third, which is not shown under `bold.spike-proved`'s share. The band must fail it.

import type { Plant } from "../../checks/types.ts";
import { TARGETS } from "../../targets.ts";
import { plantRoutes, reading, soundRoutes } from "./routes-base.ts";

const plant: Plant = {
  id: "bold.starts-on-some-hands",
  rows: ["L124", "B5.24-routes"],
  what: "a scaler that hands drawn at random from the pool take over the line on a third of hands, though the hands pooled read under it",
  async make(game, ctx) {
    const f = soundRoutes(game, ctx.gameId);
    const line = TARGETS["routes.line"].value;
    const hands = Array.from({ length: 24 }, (_, i) => ({ with: i % 3 === 0 ? line * 1.3 : line * 0.6, without: line * 0.5 }));
    const reads = f.result.reads.map((r) => (r.scaler.id === f.a ? { ...r, filler: { ...r.filler, with: reading(line * 0.8), hands } } : r));
    return { game, ctx: plantRoutes(ctx, plant.id, { ...f.result, reads }) };
  },
};

export default plant;
