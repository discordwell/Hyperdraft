// A measured value edited by hand (ask T1-refs-seal, 2026-12-13; the sixth game's T1 verifier added 0.2 to one
// picture's near-black share and every test and the gate passed): a copy of the game's research folder whose
// references.json has one number changed after refs.py measure wrote it. research.tags must fail it.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.references-edited",
  rows: ["L32"],
  what: "one measured number of references.json changed by hand after the reference script wrote it",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "references-edited");
    const file = join(research.dir!, "references", "references.json");
    const m = JSON.parse(readFileSync(file, "utf8")) as { refs: { pictures: { colour: { pixels: number } }[] }[] };
    m.refs[0]!.pictures[0]!.colour.pixels += 1;
    writeFileSync(file, `${JSON.stringify(m, null, 1)}\n`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
