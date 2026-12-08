// Default 11 (B 5.14: "the $4 is the problem: it's totally inconsistent"): the hook's sum turns up again by coincidence,
// as the clerk's filing fee did in the first draft.

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.hook-coincidence",
  rows: ["B5.14-hook"],
  what: "Rosa's bar charges four dollars for a round, a second four dollars that is not Ida's",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a2.rosa", (x) => addLine(x, { by: "rosa", text: "Coyle's bookkeeper paid four dollars for the round." }))),
};

export default plant;
