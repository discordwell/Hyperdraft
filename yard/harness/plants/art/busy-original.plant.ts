// The state L57 corrects: style B as first drawn, "I love the vibrancy of B I just wish it weren't so busy"
// (2026-12-03). `art.vibrancy-and-busyness` must fail it on busyness.

import type { Plant } from "../../checks/types.ts";
import { plantFolder, plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.busy-original",
  rows: ["L57"],
  what: "the batch is a style's busy first probe (the game's own in its art run's plants.json, else the first game's style/B/raw, the plates the owner saw)",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => {
    const f = plantFolder(runs, "art.busy-original", "style/B/raw");
    return { what: `a style as first drawn, too busy: ${f.what}`, dir: f.dir };
  })) }),
};

export default plant;
