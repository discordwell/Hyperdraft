// The state L57 corrects: style B as first drawn, "I love the vibrancy of B I just wish it weren't so busy"
// (2026-12-03). `art.vibrancy-and-busyness` must fail it on busyness.

import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.busy-original",
  rows: ["L57"],
  what: "the batch is style B's first probe (style/B/raw), whose plates are the busy ones the owner saw",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => ({ what: "style B as first drawn (style/B/raw)", dir: join(runs, "style", "B", "raw") }))) }),
};

export default plant;
