// A matte fault the first game had: pilot 1's Mugger idle, on which the image tool painted a small opaque block in
// the canvas's top-left corner (rejected/B-orange/log.md, 2026-12-03). It is put back in place of the kept idle;
// `art.consistency` must fail and name char.mugger.idle.

import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.stray-piece",
  rows: [],
  what: "the Mugger's idle is the rejected pilot matte with a stray block in its corner; consistency names char.mugger.idle",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (runs, own) => ({ ...own, what: `${own.what}, the Mugger's idle from pilot 1's reject`, replace: { "char.mugger.idle": join(runs, "rejected", "B-orange", "char.mugger.idle_v1.matte.png") } }))),
  }),
};

export default plant;
