// The `restoreSymbols` operation (bible part 4 V36, 2026-12-04). Unit: drink.
// Execute: rule 168's "an effect may give them back": the leftmost card in your
// hand whose symbols are dead this turn has them again, so it can be spent, and
// a `marked` event says so; nothing when no card in hand has dead symbols. Its
// pair is not checked again (rule 91 pairs only as a card is drawn).
// Text: the leftmost card in your hand with dead symbols gets them back

import type { OpModule } from "@yard/core";

export const restoreSymbols: OpModule<"restoreSymbols"> = {
  execute(_op, _ctx, es) {
    const card = es.enc.piles.hand.find((h) => h.dead === true);
    if (card === undefined) return;
    delete card.dead;
    es.log.emit({ e: "marked", card: card.uid, miss: card.miss === true, dead: false });
  },
  text() {
    return "the leftmost card in your hand with dead symbols gets them back";
  },
};
