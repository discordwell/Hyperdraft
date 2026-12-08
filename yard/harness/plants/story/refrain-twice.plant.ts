// Default 12, the tone (a refrain once a speaker): Ida says "Bring my Dot home." again at Sorkin's, so her call loses
// its weight (story-v3 BUILD.md H1, 2026-12-08: the third story cut "It's what there is").

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.refrain-twice",
  rows: [],
  what: "Ida says \"Bring my Dot home\" in two scenes",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.sorkin", (x) => addLine(x, { by: "ida", text: "Bring my Dot home." }))),
};

export default plant;
