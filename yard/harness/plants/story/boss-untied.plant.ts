// Default 4 (B 5.14: "he's been bankrolling the other two"): Hale's ties to Ashworth are said only in a pool case, so a
// run can end Act 2 never hearing who pays the mayor.

import type { Plant } from "../../checks/types.ts";
import { onBible, state, unstate, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.boss-untied",
  rows: ["B5.14-villain"],
  what: "every tie from Hale to Ashworth is stated only in a pool case",
  make: (game, ctx) =>
    onBible(game, ctx, (s) =>
      withScene(withScene(withScene(s, "a2.down-nine", (x) => unstate(x, "cil-crates")), "a2.gate", (x) => unstate(x, "hale-takes-money")), "a2.molly-b", (x) => state(x, "cil-crates", "hale-takes-money")),
    ),
};

export default plant;
