// The `exhaustFromHand` operation (V13). Unit: operations and text.
// Execute: pauses for up to n choices from the hand; each chosen card is Exhausted (rule 6) until the encounter ends, Junk and Hangover included. A doneChoosing action stops early.
// Text, for example: Exhaust up to 2 cards from your hand

import type { OpModule } from "../rules.ts";
import { beginHandChoice } from "../engine/choose.ts";
import { plural } from "../text/grammar.ts";

export const exhaustFromHand: OpModule<"exhaustFromHand"> = {
  execute(op, _ctx, es) {
    beginHandChoice(es, "exhaustFromHand", op.n);
  },
  text(op, tc) {
    if (op.n >= tc.game.content.economy.handCap) return "exhaust any number of cards from your hand";
    return op.n === 1 ? "you may Exhaust a card from your hand" : `exhaust up to ${plural(op.n, "card", "cards")} from your hand`;
  },
};
