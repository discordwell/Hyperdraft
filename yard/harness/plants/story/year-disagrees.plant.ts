// Rule 12's facts (dates, ages and years agree everywhere they appear): one line moves Tom Pruitt's death to '23, where
// the intro, the carbon and the chronology have 1921.

import type { Plant } from "../../checks/types.ts";
import { addLine, onBible, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.year-disagrees",
  rows: [],
  what: "a line dates Tom Pruitt's death to 1923 against the chronology's 1921",
  make: (game, ctx) => onBible(game, ctx, (s) => withScene(s, "a2.steward", (x) => addLine(x, { by: "nell", text: "Walt was on the shift that found Tom Pruitt in '23.", dates: [{ event: "tom-died", year: 1923 }] }))),
};

export default plant;
