// Default 5 (no dead or gone person speaks again): Dunne, whom the water takes at Sluice Gate Nine, speaks at the
// League's ball in Act 3.

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.gone-speaks",
  rows: ["B5.14-outline"],
  what: "Dunne speaks in Act 3 after the water took him in Act 2",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a3.ball", (x) => addLine(x, { by: "dunne", text: "Nice coat, Sloane. Gate Nine's still mine." }))),
};

export default plant;
