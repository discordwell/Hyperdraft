// The `topdeck` operation (V12). Unit: operations and text.
// Execute: pauses for n choices from the hand (all of it if it holds fewer); each chosen card goes on top of the draw pile, the front of the window (rule 89), so the last one chosen is drawn first. Junk may be chosen.
// Text, for example: put a card from your hand on top of your draw pile; put 2 cards from your hand on top of your draw pile

import type { OpModule } from "../rules.ts";
import { beginHandChoice } from "../engine/choose.ts";

export const topdeck: OpModule<"topdeck"> = {
  execute(op, _ctx, es) {
    beginHandChoice(es, "topdeck", op.n);
  },
  text(op) {
    return `put ${op.n === 1 ? "a card" : `${op.n} cards`} from your hand on top of your draw pile`;
  },
};
