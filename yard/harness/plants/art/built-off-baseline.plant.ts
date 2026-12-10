// The prototype's own fault (yard/notes/hk-proto/raster/notes.md: "a pick swung below the feet"): the miner's idle
// holds its pick low enough that the blade reaches under its feet, so the finals stand the blade on the baseline and
// the miner floats. `art.built` must fail and name char.miner.idle.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtCtx } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.built-off-baseline",
  rows: [],
  what: "the built miner's idle holds its pick below its feet; the built part names char.miner.idle",
  make: async (game, ctx) => {
    const { plantedBatch, write } = await import("../../../tools/art/built/plant.ts");
    const dir = await plantedBatch("off-baseline", (models) => {
      const f = join(models, "figures", "miner.vox");
      write(models, "figures/miner.vox", readFileSync(f, "utf8").replace(/(pose idle\n(?:.*\n)*?\s*pick\s+rz )-?\d+/, "$1-56"));
    });
    const planted: ArtCtx = { ...ctx, art: { what: "a built batch whose miner floats on its pick", dir } };
    return { game, ctx: planted };
  },
};

export default plant;
