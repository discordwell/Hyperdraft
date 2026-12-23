// The `thisTurn` operation: a rule bent until your turn ends. Unit: operations and text.
// Execute: sets the turn's own flag, which goes with the turn (state.ts freshTurnState).
//   hand: the cards left in your hand stay there as the turn ends (zones.discardHandAtEndOfTurn).
//   paired: each card you draw is Paired as it comes (zones.drawCards).
//   block: your Block is not taken off as your next turn starts (turn.startPlayerTurn).
//   wild: a card in the hand shows wilds in place of its symbols (triggers.effectiveSymbols).
//   both: every card you play has Both (encounter.startCardPlay).
// Text: the cards left in your hand stay when this turn ends; cards you draw this turn are Paired; every card you play this turn has Both

import type { ThisTurnOp } from "../ops.ts";
import type { OpModule } from "../rules.ts";
import { blockWord, wordsOf } from "../text/words.ts";

const SAYS: Readonly<Record<ThisTurnOp["rule"], string>> = {
  hand: "the cards left in your hand stay when this turn ends",
  paired: "cards you draw this turn are Paired",
  block: "your Block stays next turn",
  both: "every card you play this turn has Both",
  wild: "every symbol in your hand is wild this turn",
};

export const thisTurn: OpModule<"thisTurn"> = {
  execute(op, _ctx, es) {
    const t = es.enc.turnState;
    if (op.rule === "hand") t.handStays = true;
    else if (op.rule === "paired") t.drawsPaired = true;
    else if (op.rule === "block") t.blockStays = true;
    else if (op.rule === "wild") t.allWild = true;
    else t.allBoth = true;
  },
  text(op, tc) {
    return SAYS[op.rule].replace("Block", blockWord(wordsOf(tc.game)));
  },
};
