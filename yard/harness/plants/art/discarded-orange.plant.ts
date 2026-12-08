// The fixture of L58: the cleared batch, the palette the owner set aside at "maybe a bit less orange--for whatever
// reason all of your designs are primarily orange/black" (2026-12-03). `art.hue-spread` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantFolder, plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.discarded-orange",
  rows: ["L58"],
  what: "the batch is a palette the owner discarded for orange (the game's own in its art run's plants.json, else the first game's raw/B-orange): its cast is red and orange",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => {
    const f = plantFolder(runs, "art.discarded-orange", "raw/B-orange");
    return { what: `a discarded orange palette: ${f.what}`, dir: f.dir };
  })) }),
};

export default plant;
