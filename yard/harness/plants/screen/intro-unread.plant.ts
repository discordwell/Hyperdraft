// An introduction that does not say who the player is: three trusted readers of this build answered its page, and each
// picked "the page does not say who the player is". Written as the reader stage writes (signed, in a planted root), so
// the gate reads it as it reads any game's.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { openCache } from "../../readers/cache.ts";
import { frameKey } from "../../readers/frames.ts";
import { lookIn } from "../../readers/look.ts";
import { introQuestion } from "../../readers/intro.ts";
import { plantRoot } from "./base.ts";
import { INTRO, introFrame } from "./intro-base.ts";
import { gameOf } from "./wired-base.ts";

const plant: Plant = {
  id: "screen.intro-unread",
  rows: ["L109"],
  what: "the run's introduction, answered by three trusted readers of its build as not saying who the player is",
  async make(given, ctx) {
    const game = await gameOf(given, ctx);
    const f = introFrame();
    const planted = plantRoot(ctx, plant.id, [f]);
    const q = introQuestion(game, INTRO);
    const cache = openCache(planted.root, planted.gameId, { sign: true });
    const run = (JSON.parse(readFileSync(join(planted.root, factsSubdir(planted.gameId), "index.json"), "utf8")) as { build: string }).build;
    const at = new Date().toISOString();
    for (const r of ["a", "b", "c"]) {
      cache.putCalibration({ question: q.id, reader: r, version: `v-${r}`, kind: "model", run, trusted: true, frames: [], at });
      for (const [size, page] of Object.entries(f.pages)) cache.put({ key: frameKey(f.hash, size, page), question: q.id, reader: r, version: `v-${r}`, answer: { who: "unclear", doing: "aim" }, at, look: lookIn(page) });
    }
    return { game, ctx: planted };
  },
};

export default plant;
