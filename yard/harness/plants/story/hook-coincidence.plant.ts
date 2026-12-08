// Default 11 (B 5.14: "the $4 is the problem: it's totally inconsistent"): the hook's object turns up again by
// coincidence, as the clerk's filing fee did in the first draft. The third story's hook is Ida's carbon, so the plant
// gives Rosa carbons of her own (story-v3 BUILD.md H1, 2026-12-08).

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.hook-coincidence",
  rows: ["B5.14-hook"],
  what: "Rosa keeps carbons of her tabs, a second carbon that is not Ida's",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a2.rosa", (x) => addLine(x, { by: "rosa", text: "Rosa keeps a carbon of every tab." }))),
};

export default plant;
