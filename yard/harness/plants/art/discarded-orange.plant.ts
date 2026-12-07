// The fixture of L58: the cleared batch, the palette the owner set aside at "maybe a bit less orange--for whatever
// reason all of your designs are primarily orange/black" (2026-12-03). `art.hue-spread` must fail it.

import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.discarded-orange",
  rows: ["L58"],
  what: "the batch is the discarded B-orange palette (raw/B-orange): its cast is red and orange",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => ({ what: "the discarded palette B-orange (raw/B-orange)", dir: join(runs, "raw", "B-orange") }))) }),
};

export default plant;
