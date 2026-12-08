// Default 7 (B 5.14: "it's kind of good to tease it a little bit"): an Act 1 case shows the occult before the turn
// with nothing in the scene to explain it away.

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.turn-sprung",
  rows: ["B5.14-tease"],
  what: "an Act 1 pool case shows a shadow that moves on its own, with no cover story",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.shakedown", (x) => addLine(x, { by: "augie", text: "The cobbler's shadow kept working after he stopped.", hint: { cover: null } }))),
};

export default plant;
