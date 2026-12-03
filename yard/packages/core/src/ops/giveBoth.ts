// The `giveBoth` operation (V16). Unit: operations and text.
// Execute: sets turnState.nextPlayHasBoth: the next card played this turn has Both (rule 7) for that play. It lapses at the end of the turn, and a second one before a play still marks one card.
// Text, for example: the next card you play this turn has Both

import type { OpModule } from "../rules.ts";

export const giveBoth: OpModule<"giveBoth"> = {
  execute(_op, _ctx, es) {
    es.enc.turnState.nextPlayHasBoth = true;
  },
  text() {
    return "the next card you play this turn has Both";
  },
};
