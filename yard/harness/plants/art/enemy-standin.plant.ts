// "Every new monster needs a new skin" (B 5.14): the game's finals with one enemy's pictures removed, so the client
// would draw a stand-in in code. `art.coverage` must fail and name enemy/nightbird.

import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.enemy-standin",
  rows: ["B5.14-skin"],
  what: "the Nightbird's pictures are removed from the game's finals; coverage names enemy/nightbird as drawn in code",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (_, own) => ({ ...own, what: `${own.what}, the Nightbird's pictures removed`, drop: ["char.nightbird.idle", "char.nightbird.attack", "char.nightbird.hit"] }))),
  }),
};

export default plant;
