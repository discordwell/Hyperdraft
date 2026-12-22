// The `scry` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: scry.beginScry with the evaluated amount (Pocket Loupe's bonus is added inside beginScry).
// Text, for example: scry 3
//
// In combat the text shows the number beginScry will reveal, scryBonus
// statics included, so shown and done cannot differ. A text whose counts are
// not known yet (a part after a choice, text/hand.ts) leaves out a bonus whose
// condition reads the cards (F1: Shiner's Paired cards in hand): the condition
// is read as the scry begins, in a state the screen cannot know, and the
// relic's own text says when it adds. One on your Drunk is read now
// (staticTotal).

import type { OpModule } from "../rules.ts";
import { beginScry } from "../engine/scry.ts";
import { staticTotal } from "../engine/triggers.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";

// The owner, 2026-12-20: scry is shared by many deckbuilders; common code shows the next X cards and lets you sort them.
// This op and its one pending choice (`scryPlace`, engine/scry.ts) are that code for every game on the chassis; the
// shell draws its screen (packages/shell/src/ui/Sort.tsx), and the text game and the sim's players answer it.
export const scry: OpModule<"scry"> = {
  execute(op, ctx, es) {
    beginScry(es, evalAmount(es, op.n, ctx));
  },
  text(op, tc) {
    const combat = tc.combat;
    const bonus = combat === null ? 0 : staticTotal(combat.es, "scryBonus", combat.countsUnknown === true ? "unseen" : "now");
    return words("scry", quantity(tc, op.n, () => "", { fix: (n) => n + bonus }));
  },
};
