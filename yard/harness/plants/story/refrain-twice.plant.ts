// Default 12, the tone (a refrain once a speaker): Ida says "It's what there is." again at Sorkin's, so her doorstep
// line loses its answer.

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.refrain-twice",
  rows: [],
  what: "Ida says \"It's what there is\" in two scenes",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.sorkin", (x) => addLine(x, { by: "ida", text: "It's what there is." }))),
};

export default plant;
