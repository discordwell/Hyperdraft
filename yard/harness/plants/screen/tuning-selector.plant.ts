// A choice of tuning on the new-run page (the owner, BRIEF 5.19: "we shouldn't have two selectors for 'sort of more
// powerful' and 'even more powerful'"): a page drawn on the shell, the new-run page with Regular and Hard and, beside
// them, a control for each of two tunings, on a game whose manifest does not say it is in tuning.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.tuning-selector",
  rows: ["B5.19-one-tuning"],
  what: "the new-run page offers two tunings beside Regular and Hard, on a game not in tuning",
  async make(game, ctx) {
    const f = baseFrameV2("between");
    const out = { ...f, id: "planted/new-run", tags: ["page:newRun"] };
    for (const page of Object.values(out.pages) as Mutable<FrameFactsV2>[]) {
      page.page.kind = "newRun";
      const like = page.controls[0]!;
      page.controls = [
        ...["difficulty-regular", "difficulty-hard", "variant-base", "variant-bold-1"].map((s, i) => ({ ...like, i: 100 + i, id: `setting:${s}`, moveOn: null, attrs: { setting: s }, text: s.toUpperCase() })),
        ...page.controls,
      ];
    }
    return { game, ctx: plantRoot(ctx, plant.id, [out]) };
  },
};

export default plant;
