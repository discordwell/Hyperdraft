// Default 3: the Ragman's reasons come only in his own fight, from his dying words, and nothing before it says what he
// did to Dot (the intro and day 9 no longer say it).

import type { Plant } from "../../checks/types.ts";
import { onBible, state, unstate, withScene } from "./base.ts";

const plant: Plant = {
  id: "story.reason-in-fight",
  rows: [],
  what: "what the Ragman did to Dot is first said in his own fight",
  make: (game, ctx) =>
    onBible(game, ctx, (s) => {
      let out = withScene(withScene(s, "a1.intro", (x) => unstate(x, "dot-on-account")), "a1.day9", (x) => unstate(x, "ragman-has-dot"));
      for (const form of ["cage", "vault", "roofs"]) out = withScene(out, `a1.loft.${form}`, (x) => state(x, "dot-on-account", "ragman-has-dot"));
      return out;
    }),
};

export default plant;
