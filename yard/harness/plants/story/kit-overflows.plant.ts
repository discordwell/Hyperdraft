// Default 6 (B 5.14: the ritual's components are "like 3 or 4"): the kit's cap is raised to four besides the book, so a
// run can reach the mirror with five pieces.

import type { Plant } from "../../checks/types.ts";
import { onBible } from "./base.ts";

const plant: Plant = {
  id: "story.kit-overflows",
  rows: ["B5.14-ritual"],
  what: "the kit holds up to four pieces besides the book, past the promised three or four",
  make: (game, ctx) => onBible(game, ctx, (s) => ({ ...s, collectible: { ...s.collectible!, cap: 4 } })),
};

export default plant;
