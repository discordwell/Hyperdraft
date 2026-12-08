// Rule 10's words (B 5.14: "the fact that they have no impact AND that you say they have no impact is truly, worst of
// all possible worlds"): a string tells the player an optional step has no effect.

import type { Plant } from "../../checks/types.ts";
import { onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.says-no-effect",
  rows: ["B5.14-optional-words"],
  what: "Learn the marks says it has no effect on the case",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.jungle", (x) => ({ ...x, optional: { ...x.optional!, lines: [...(x.optional?.lines ?? []), { by: "narrator", text: "The case never needs it: learning the marks has no effect." }] } }))),
};

export default plant;
