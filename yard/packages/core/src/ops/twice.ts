// The `twice` operation (Double Shift). Unit: operations and text.
// Execute: sets turnState.nextPlayTwice: the next card played this turn does its words twice (encounter.playCard), a Habit
// for as long as it is in play (`EncounterState.habitsTwice`). It lapses at the end of the turn, and a second one before a play still marks one card.
// Text: the next card you play this turn happens twice

import type { OpModule } from "../rules.ts";

export const twice: OpModule<"twice"> = {
  execute(_op, _ctx, es) {
    es.enc.turnState.nextPlayTwice = true;
  },
  text() {
    return "the next card you play this turn happens twice";
  },
};
