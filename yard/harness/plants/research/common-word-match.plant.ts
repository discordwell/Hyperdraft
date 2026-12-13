// A common word alone as a match string (ask T1-lint-common-word, 2026-12-13): the fourth game's verifier planted
// "train" on a row of its list and lint passed; a train game's own words would hit it. A copy of the game's research
// folder with a row matching "train". research.tags, which lints the list, must fail it.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.common-word-match",
  rows: ["L80"],
  what: "a row of the list of what belongs to one work matches \"train\" alone",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "common-word-match");
    mkdirSync(join(research.dir!, "belongs"), { recursive: true });
    const row = { id: "planted-1", name: "Rails of a planted work", kind: "name", owner: "a video game (Planted Rails)", match: ["train"], instead: "", why: "[read R1]" };
    writeFileSync(join(research.dir!, "belongs", "planted.json"), `${JSON.stringify({ unit: "planted", written: "2026-12-13", rows: [row] }, null, 1)}\n`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
