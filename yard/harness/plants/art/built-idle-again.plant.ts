// A model route's lazy pose: the beast's attack is written as its idle again (`pose attack from idle`, nothing moved),
// so the stage shows no lunge. `art.built` must fail and name char.beast.attack.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtCtx } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.built-idle-again",
  rows: [],
  what: "the built beast's attack is its idle again; the built part names char.beast.attack",
  make: async (game, ctx) => {
    const { plantedBatch, write } = await import("../../../tools/art/built/plant.ts");
    const dir = await plantedBatch("idle-again", (models) => {
      const f = join(models, "figures", "beast.vox");
      write(models, "figures/beast.vox", `${readFileSync(f, "utf8")}\npose attack from idle\n`);
    });
    const planted: ArtCtx = { ...ctx, art: { what: "a built batch whose beast attacks in its idle", dir } };
    return { game, ctx: planted };
  },
};

export default plant;
