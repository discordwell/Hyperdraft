// Too many words between fights (L60, the owner 2026-12-03: "It doesn't need to say 'The CASE' in capital letters."),
// on a page drawn on the shell (facts version 2): on the page between fights at 1920 by 1080, a label and a paragraph
// that name what the page already shows, past the budget its game gives the page's kind.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";
import { layWallV2 } from "./v2-words-wall.plant.ts";
import { WALL } from "./words-wall.plant.ts";

export const SIZE = "1920x1080";

const plant: Plant = {
  id: "screen.v2-words-page",
  rows: ["L60"],
  what: "a label in capitals and a paragraph of 40 words on a shell page between fights at 1920 by 1080",
  async make(game, ctx) {
    const f = baseFrameV2("between");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    layWallV2(page, "planted-label", "CHOOSE A CARD");
    layWallV2(page, "planted-wall", WALL);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
