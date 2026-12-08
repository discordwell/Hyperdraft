// Rule 9 (B 5.14: "the same chick that you've seen in three different acts"): one painting carries two names. Gorski's
// painting is shown again as "the old miner" at the Policy Writer, as the trunk showed the Sandhog for the old striker.

import type { Plant } from "../../checks/types.ts";
import { onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.painting-two-names",
  rows: ["B5.14-skin"],
  what: "person.chairman, Gorski's painting, is shown as \"the old miner\" in another case",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a2.policy-writer", (x) => ({ ...x, shows: [...(x.shows ?? []), { picture: "person.chairman", as: "the old miner" }] }))),
};

export default plant;
