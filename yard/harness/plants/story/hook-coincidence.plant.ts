// Default 11 (B 5.14: "the $4 is the problem: it's totally inconsistent"): the hook's object turns up again by
// coincidence, as the clerk's filing fee did in the first draft. The hook is Ida's paper, named by her mark, so the
// plant gives Rosa papers of her own with marks on them (BUILD-WORDS W12).

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.hook-coincidence",
  rows: ["B5.14-hook"],
  what: "Rosa keeps a paper on every tab with her mark on it, a second paper that is not Ida's",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a2.rosa", (x) => addLine(x, { by: "rosa", text: "Rosa keeps a paper on every tab, with her mark on it." }))),
};

export default plant;
