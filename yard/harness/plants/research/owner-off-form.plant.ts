// An owner in none of shape B's forms (ask T1-lint-owner, 2026-12-13): the sixth game's verifier wrote a row's owner
// as "Games Workshop", lint passed, and a source the owner should have held then passed its folder's test. A copy of
// the game's research folder with such a row. research.tags, which lints the list, must fail it.

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.owner-off-form",
  rows: ["L80"],
  what: "a row of the list of what belongs to one work gives its owner as \"Games Workshop\"",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "owner-off-form");
    mkdirSync(join(research.dir!, "belongs"), { recursive: true });
    const row = { id: "planted-1", name: "A planted marine", kind: "character", owner: "Games Workshop", match: ["a planted marine"], instead: "", why: "[read R1]" };
    writeFileSync(join(research.dir!, "belongs", "planted.json"), `${JSON.stringify({ unit: "planted", written: "2026-12-13", rows: [row] }, null, 1)}\n`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
