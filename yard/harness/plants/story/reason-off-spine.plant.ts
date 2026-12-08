// Rule 2 (B 5.14: "why do we care about taking down the boss"): a boss's reason lives only in a pool case. Hale's
// flooding of the sit-down is said in Rosa Hears Things and not at the gate.

import type { Plant } from "../../checks/types.ts";
import { onBible, state, unstate, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.reason-off-spine",
  rows: ["B5.14-boss-reason"],
  what: "why Hale must fall (he floods the sit-down) is stated only in a pool case",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(withScene(s, "a2.gate", (x) => unstate(x, "hale-floods")), "a2.rosa", (x) => state(x, "hale-floods"))),
};

export default plant;
