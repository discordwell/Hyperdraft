// A source named by an address in the references' list (ask T1-sources-address, 2026-12-13): the fourth game's
// verifier planted a Commons host in the first reference's population on a scratch copy of its folder, and tags.py
// and the gate passed, reading only Markdown. A copy of the game's research folder with that change, measured as the
// reference script would write it. research.tags must fail it.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, asMeasured, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.address-in-sources",
  rows: ["L80"],
  what: "references/sources.json's first reference says its pictures were fetched from commons.wikimedia.org",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "address-in-sources");
    const file = join(research.dir!, "references", "sources.json");
    const s = JSON.parse(readFileSync(file, "utf8")) as { refs: { population: string }[] };
    s.refs[0]!.population = `${s.refs[0]!.population}, fetched from commons.wikimedia.org`;
    writeFileSync(file, `${JSON.stringify(s, null, 1)}\n`);
    asMeasured(research.dir!);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
