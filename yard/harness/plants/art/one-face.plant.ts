// B 5.14: "the same chick that you've seen in three different acts". One painting shown for two people: June's bust
// is Rosa's picture. `art.likeness` must list bust/june with bust/rosa.

import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.one-face",
  rows: ["B5.14-skin"],
  what: "June's bust is replaced by Rosa's picture; the likeness list holds bust/june and bust/rosa",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (_, own) => ({ ...own, what: `${own.what}, June's bust painted as Rosa's`, replace: { "bust.june": join(own.dir, "bust.rosa.webp") } }))),
  }),
};

export default plant;
