// The lantern asks for its one energy every turn, and not only as a fight is won, and it lights the foes too. Its rules are
// mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";

export const KEEP_IT_LIT: DealFile = {
  name: "Keep It Lit",
  face: "Every win adds a light to your lantern, but foes start with half as much Flame as it gives you. End a turn without exactly 1 energy, and it goes out, with all your Flame.",
  sets: {},
  // What keeps a lantern that every win lights anyway, and the lantern that is never lit.
  leaves: [cardKey("cover"), relicId("moth_dark"), relicId("moth_fee")],
};
