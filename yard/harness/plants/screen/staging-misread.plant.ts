// A scene that does not make sense (L78): on a fight page whose step declares the hero acting on an enemy, three
// trusted readers of the build answered that the enemy acts on the hero. Written as the reader stage writes (signed, in
// a planted root); the advisory check must list the page.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { openCache } from "../../readers/cache.ts";
import { frameKey } from "../../readers/frames.ts";
import { lookIn } from "../../readers/look.ts";
import { stagingQuestion } from "../../readers/staging.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const CAST = { actor: "the hero", on: ["the dummy"], by: [] as string[] };

/** The base fight page tagged `staging`, its facts declaring the cast. */
export function stagingFrame() {
  const f = baseFrameV2("fight");
  const tags = [...f.tags, "staging"];
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, tags };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), staging: { ...CAST, on: [...CAST.on], by: [...CAST.by] } };
  }
  return { ...f, tags };
}

const plant: Plant = {
  id: "screen.staging-misread",
  rows: ["L78"],
  what: "a fight page whose step says the hero acts on the dummy, read by three trusted readers as the dummy acting on the hero",
  async make(game, ctx) {
    const f = stagingFrame();
    const planted = plantRoot(ctx, plant.id, [f]);
    const q = stagingQuestion([CAST]);
    const key = (name: string) => Object.entries(q.fields["actor"]!).find(([, v]) => v === name)![0];
    const run = (JSON.parse(readFileSync(join(planted.root, factsSubdir(planted.gameId), "index.json"), "utf8")) as { build: string }).build;
    const cache = openCache(planted.root, planted.gameId, { sign: true });
    for (const r of ["a", "b", "c"]) {
      cache.putCalibration({ question: q.id, reader: r, version: `v-${r}`, kind: "model", run, trusted: true, frames: [], at: "" });
      cache.put({ key: frameKey(f.hash, "1440x900", f.pages["1440x900"]!), question: q.id, reader: r, version: `v-${r}`, answer: { actor: key("the dummy"), on: key("the hero"), by: "nobody" }, at: "", look: lookIn(f.pages["1440x900"]!) });
    }
    return { game, ctx: planted };
  },
};

export default plant;
