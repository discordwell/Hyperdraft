// Default 2: the genre turn is said only in a pool case, so a run can miss it. The book's back pages move from Act 1's
// closing cutscene to The Gray Homburg.

import type { Plant } from "../../checks/types.ts";
import { onBible, state, unstate, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.turn-in-pool",
  rows: [],
  what: "the genre turn is stated only in a pool case",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(withScene(s, "a1.close", (x) => unstate(x, "book-unexplained")), "a1.gray-homburg", (x) => state(x, "book-unexplained"))),
};

export default plant;
