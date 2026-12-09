// A dark veil over the hand on a play turn (the HE check, 2026-12-09: the cover reading and the first look read only
// pages with a pending choice, so a veil over the hand while the player picks a card to play was read by no check that
// takes no pointer). On the base shell page's fight at rest, no choice pending, at 1440 by 900: every card in hand
// shows a tenth of itself, as the facts step's live plant of a 90% veil on a play turn reads; the other sizes clear.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { CoverFacts } from "../../../packages/shell/gfx/cover.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";
import { coverOfPage } from "./v2-cards-veiled.plant.ts";

export const SIZE = "1440x900";

/** The base's fight at rest with a clear cover reading at every size: what an honest facts step writes on a play turn. */
export function playWithCover(): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  for (const p of Object.values(f.pages)) (p as Mutable<FrameFactsV2> & { cover?: CoverFacts }).cover = coverOfPage(p, 1);
  return f;
}

const plant: Plant = {
  id: "screen.hand-veiled-play",
  rows: ["L100"],
  what: "a 90% dark veil that takes no pointer over the hand of a shell page's fight at rest, no choice pending, at 1440 by 900",
  async make(game, ctx) {
    const f = playWithCover();
    const page = f.pages[SIZE] as FrameFactsV2 & { cover?: CoverFacts };
    page.cover = coverOfPage(page, 0.098);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
