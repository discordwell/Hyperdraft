// The lantern asks for its one energy every turn, and not only as a fight is won. Its rules are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";

export const KEEP_IT_LIT: DealFile = {
  name: "Keep It Lit",
  face: "Every win adds a light to your lantern. But end a turn without exactly 1 energy, and it goes out, with all your Flame.",
  sets: {},
  // What keeps a lantern that every win lights anyway, and the lantern that is never lit.
  leaves: [cardKey("leftlight"), relicId("moth_dark"), relicId("moth_fee")],
};
