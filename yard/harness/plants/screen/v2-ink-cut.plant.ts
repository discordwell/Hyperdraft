// Words whose ink a box cuts, on a page drawn on the shell (facts version 2): on a fight at 1024 by 768, a hand card's
// title with the tops of its capitals cut by its own line box, which the walker reads as its ink past the box
// (TextRun.inkCut). The second game's slice drew exactly this on its 96 px hand cards and every screen check passed it
// (ask T7-card-name-ink).

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1024x768";

const plant: Plant = {
  id: "screen.v2-ink-cut",
  rows: ["L140"],
  what: "a shell page's card title with its capitals' ink cut by its line box, on a fight at 1024 by 768",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const run = page.text.find((t) => t.kind === "cards" && /\p{Lu}/u.test(t.text)) as (Mutable<FrameFactsV2>["text"][number] & { inkCut?: true }) | undefined;
    if (run === undefined) throw new Error("the v2 base fight has no card words with a capital");
    run.inkCut = true;
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
