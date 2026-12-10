// B 5.14: "every enemy has a picture of its own". A second enemy built from the prowler's model with its colours swapped
// (a brown hound from the blue prowler). `art.built` must fail and name the pair hound+prowler.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtCtx } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.built-recolour",
  rows: ["B5.14-skin"],
  what: "a hound built from the prowler's model with its colours swapped; the built part names hound+prowler",
  make: async (game, ctx) => {
    const { plantedBatch, write } = await import("../../../tools/art/built/plant.ts");
    const dir = await plantedBatch("recolour", (models) => {
      const prowler = readFileSync(join(models, "figures", "prowler.vox"), "utf8");
      const swap = "use palette\ncolour fur #8a5a3c\ncolour furdeep #5a3a28\ncolour furpale #d8b890\ncolour crystal #e6a35a glow 0.45\n";
      write(models, "figures/hound.vox", prowler.replace("model prowler", "model hound").replace("use palette\n", swap));
    });
    const planted: ArtCtx = { ...ctx, art: { what: "a built batch with a recoloured prowler for a second enemy", dir } };
    return { game, ctx: planted };
  },
};

export default plant;
