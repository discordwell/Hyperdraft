// The lantern asks for its one energy every turn, and not only as a fight is won. Its rules are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { cardKey } from "../content/cards.ts";

export const KEEP_IT_LIT: DealFile = {
  name: "Keep It Lit",
  face: "However you win a fight, your lantern gains a light. But end a turn without exactly 1 energy, and the lantern goes out, and all your Flame with it.",
  sets: {},
  // What keeps a lantern that every win lights anyway, and the lantern that is never lit.
  leaves: [cardKey("cover"), relicId("moth_dark"), relicId("moth_fee")],
};
