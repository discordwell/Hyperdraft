// L59: "we just don't want rain all the time!" The game's finals with every place raining; `art.weather` must list
// every place.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import type { BatchManifest } from "../../../tools/art/check/batch.ts";
import { plantSource } from "../../checks/art/run.ts";

const plant: Plant = {
  id: "art.always-raining",
  rows: ["L59"],
  what: "every background of the game's finals is marked raining; weather lists every place",
  make: async (game, ctx) => ({
    game,
    ...(await plantSource(ctx, (_, own) => {
      const f = join(own.dir, "manifest.json");
      const m = existsSync(f) ? (JSON.parse(readFileSync(f, "utf8")) as BatchManifest) : { characters: {}, people: {}, backgrounds: {} };
      const backgrounds = Object.fromEntries(Object.keys(m.backgrounds ?? {}).map((k) => [k, { raining: true }]));
      return { ...own, what: `${own.what}, every place raining`, manifest: { characters: m.characters ?? {}, people: m.people ?? {}, backgrounds } };
    })),
  }),
};

export default plant;
