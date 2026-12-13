// A question research.md leaves a later stage that no reader asks (ask T1-questions-answered, 2026-12-13): the third
// game's 58 question ids matched between research.md and its readers by the join's grep alone. A copy of the game's
// research folder whose research.md lists a question id no reader defines. research.tags must fail it.

import { appendFileSync } from "node:fs";
import { join } from "node:path";
import type { Plant } from "../../checks/types.ts";
import { type ResearchCtx, plantedCopy } from "../../checks/research/run.ts";

const plant: Plant = {
  id: "research.unheld-question",
  rows: ["L80"],
  what: "research.md's questions list Q-planted-1, which no reader defines",
  async make(game, ctx) {
    const research = await plantedCopy(ctx, "unheld-question");
    appendFileSync(join(research.dir!, "research.md"), "\n## 99. Questions for later stages\n\n- **Q-planted-1**: Is a cage spent when it shuts? [judged]\n");
    const planted: ResearchCtx = { ...ctx, research };
    return { game, ctx: planted };
  },
};

export default plant;
