// A built batch older than its models (ask T6-built-skip, the second game's style stage, 2026-12-10: the art check, run
// while a build was replacing a renamed model, read the old record and threw ENOENT on the old model's path). The
// example's prowler is built, then its model is renamed, as a modeller renames a figure before building again.
// `art.built` must fail with a fault that names the missing model, and never throw.

import { renameSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { ArtCtx } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.built-stale",
  rows: ["B5.14-skin"],
  what: "a built batch whose prowler model was renamed after it was built; the built part names figures/prowler.vox",
  make: async (game, ctx) => {
    const { plantedBatch } = await import("../../../tools/art/built/plant.ts");
    const dir = await plantedBatch(
      "stale",
      () => undefined,
      (models) => renameSync(join(models, "figures", "prowler.vox"), join(models, "figures", "stalker.vox")),
    );
    const planted: ArtCtx = { ...ctx, art: { what: "a built batch whose prowler was renamed after it was built", dir } };
    return { game, ctx: planted };
  },
};

export default plant;
