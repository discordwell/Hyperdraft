// One reference short: a copy of the game's research folder whose measured references are cut to one fewer than the
// limit research.references asks (39 of 40). research.tags must fail it.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";
import { LIMITS } from "../../targets.ts";

const plant: Plant = {
  id: "research.short-references",
  rows: ["L32"],
  what: "the measured references are one fewer than the research stage measures",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "short");
    const file = join(research.dir!, "references", "references.json");
    const m = JSON.parse(readFileSync(file, "utf8")) as { refs: unknown[]; summary?: Record<string, unknown> };
    const refs = m.refs.slice(0, LIMITS["research.references"].value - 1);
    writeFileSync(file, `${JSON.stringify({ ...m, refs, summary: { ...(m.summary ?? {}), n: refs.length } }, null, 1)}\n`);
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
