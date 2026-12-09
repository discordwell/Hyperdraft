// An encounter with no frame: every encounter of the game has its frame but the first act's first, which the wiring seat
// left out. No final is kept, so nothing else is at fault.

import type { Plant } from "../../checks/types.ts";
import type { WiredCtx } from "../../checks/screen/wired.check.ts";
import { firstCase, framesOf, gameOf } from "./wired-base.ts";

const plant: Plant = {
  id: "screen.wired-no-frame",
  rows: ["B5.14-skin"],
  what: "the first act's first encounter has no recorded frame tagged for it",
  async make(given, ctx) {
    const game = await gameOf(given, ctx);
    const gone = firstCase(game);
    const planted: WiredCtx = {
      ...ctx,
      plant: plant.id,
      wiring: { frames: framesOf(game).filter((f) => !f.tags.includes(`case:${gone}`)), framesFrom: "planted frames", finals: { none: "no art run planted" }, art: null },
    };
    return { game, ctx: planted };
  },
};

export default plant;
