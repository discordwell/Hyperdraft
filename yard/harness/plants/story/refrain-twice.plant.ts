// Default 12, the tone (a refrain once a speaker): Ida asks "Will you bring her home?" again at Sorkin's, so her ask
// loses its weight. Her intro asks it once; she no longer says "Bring my Dot home." at all (BUILD-WORDS W12).

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.refrain-twice",
  rows: [],
  what: "Ida asks \"Will you bring her home?\" in two scenes",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.sorkin", (x) => addLine(x, { by: "ida", text: "Will you bring her home?" }))),
};

export default plant;
