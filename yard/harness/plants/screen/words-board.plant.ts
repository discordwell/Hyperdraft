// Too many words between fights (L60, the owner 2026-12-03: "It doesn't need to say 'The CASE' in capital letters."):
// on the case file at 1920 by 1080, a label and a paragraph that name what the screen already shows.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";
import { WALL, layWall } from "./words-wall.plant.ts";

export const SIZE = "1920x1080";

const plant: Plant = {
  id: "screen.words-board",
  rows: ["L60"],
  what: "THE CASE in capitals and a paragraph of 40 words on the case file at 1920 by 1080",
  async make(game, ctx) {
    const f = baseFrame("caseFile");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    layWall(page, "planted-label", "THE CASE");
    layWall(page, "planted-wall", `${WALL} ${WALL}`);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
