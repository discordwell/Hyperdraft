// The other discarded palette: C, the Dark Deco cel batch the owner took back for "I love the vibrancy of B"
// (2026-12-03). `art.vibrancy-and-busyness` must fail it on vibrancy.

import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.discarded-dull",
  rows: ["L57"],
  what: "the batch is the discarded C palette (raw/C): dark and dull, chroma under the references'",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => ({ what: "the discarded palette C (raw/C)", dir: join(runs, "raw", "C") }))) }),
};

export default plant;
