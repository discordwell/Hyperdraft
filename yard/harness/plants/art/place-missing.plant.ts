// L110: between cases the player is in a place. The game's finals with the office's picture removed; `art.coverage`
// must fail and name it.

import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.place-missing",
  rows: ["L110"],
  what: "the office's picture (office.base) is removed from the game's finals; coverage names office/base",
  make: async (game, ctx) => ({ game, ...(await plantSource(ctx, (_, own) => ({ ...own, what: `${own.what}, the office's picture removed`, drop: ["office.base"] }))) }),
};

export default plant;
