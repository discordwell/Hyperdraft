// Default 10's reward (B 5.14: "if it is an objective, something should happen because of it"): Learn the marks only
// sets its flag, as on the trunk, and pays nothing when it fills.

import type { Plant } from "../../checks/types.ts";
import { onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.step-pays-nothing",
  rows: ["B5.14-optional-pays"],
  what: "Learn the marks pays nothing at once",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a1.jungle", (x) => ({ ...x, optional: { ...x.optional!, pays: [] } }))),
};

export default plant;
