// What the intro gate's plants start from: a page of a run's introduction on the shell (facts version 2), made from the
// base fight page with its frame tagged `intro` and the intro the game declares in its facts (page.ts INTRO_TAG,
// GamePageFacts.intro), as the client template's intro frame records them.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2 } from "./base.ts";

export const INTRO = { who: "the hero", doing: "digging down through the grid to win the last fight at the bottom" } as const;

/** The base fight page as the run's introduction: tagged `intro`, its facts declaring what the intro says. */
export function introFrame(): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  const tags = [...f.tags.filter((t) => !t.startsWith("case:")), "intro"];
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id: "intro", tags };
    p.page = { ...p.page, over: "intro" };
    p.game = { ...(p.game ?? { budget: null, reach: [], truth: {} }), intro: { ...INTRO } };
  }
  return { ...f, id: "intro", tags };
}
