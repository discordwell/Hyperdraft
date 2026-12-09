// A dark veil over the cards in reach that takes no pointer (the HD check, 2026-12-09): no hit test sees it, so the
// cards' `coveredBy` stays empty, and the facts step's cover reading shows each card at a tenth of itself, as the
// facts step's own live plant of a 90% veil reads (loops/facts.ts `plantVeil`: 0.098 on the fixture). On the base shell
// page's pending choice at 1440 by 900; its other sizes read clear.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { CoverFacts } from "../../../packages/shell/gfx/cover.ts";
import { reachCards } from "../../../packages/shell/gfx/facts.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

/** The cover reading of a page with every card in reach clear, or under a layer that leaves `shown` of it. */
export function coverOfPage(page: FrameFactsV2, shown: number, region = "planted-veil"): CoverFacts {
  return {
    cards: reachCards(page).map((c) => ({ uid: c.uid, name: c.name, box: c.box, alpha: 1, layers: shown < 1 ? [{ tag: "div", region, label: "", veil: false }] : [], shown })),
  };
}

/** The base's pending choice with a clear cover reading at every size: what an honest facts step writes. */
export function choiceWithCover(): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("choice");
  for (const p of Object.values(f.pages)) (p as Mutable<FrameFactsV2> & { cover?: CoverFacts }).cover = coverOfPage(p, 1);
  return f;
}

const plant: Plant = {
  id: "screen.v2-cards-veiled",
  rows: ["L100"],
  what: "a 90% dark veil that takes no pointer over every card in reach during a shell page's pending choice at 1440 by 900",
  async make(game, ctx) {
    const f = choiceWithCover();
    const page = f.pages[SIZE] as FrameFactsV2 & { cover?: CoverFacts };
    page.cover = coverOfPage(page, 0.098);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
