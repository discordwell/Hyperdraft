// The other discarded palette: C, the Dark Deco cel batch the owner took back for "I love the vibrancy of B"
// (2026-12-03). `art.vibrancy-and-busyness` must fail it on vibrancy.

import type { Plant } from "../../checks/types.ts";
import { plantFolder, plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.discarded-dull",
  rows: ["L57"],
  what: "the batch is a dull palette (the game's own in its art run's plants.json, else the first game's discarded raw/C): chroma under the references'",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (runs) => {
    const f = plantFolder(runs, "art.discarded-dull", "raw/C");
    return { what: `a dull palette: ${f.what}`, dir: f.dir };
  })) }),
};

export default plant;
