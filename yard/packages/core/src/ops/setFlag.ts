// The `setFlag` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 103: run.flags gets the flag once (run/flags.ts setFlag).
// Text, for example: set *letter_burned* (an order, as a rival's result); sets *cufflink* (about the step, as a reward);
// gain Sorkin's pawn tickets, gives a brass lamp pin (a flag the game names, a thing the run holds)
//
// A flag with no name prints as its id in italics, as the bible writes flags; a screen says what it records instead.

import type { OpModule } from "../rules.ts";
import { setFlag as setRunFlag } from "../run/flags.ts";
import { voiceOf } from "../text/grammar.ts";

export const setFlag: OpModule<"setFlag"> = {
  execute(op, _ctx, es) {
    setRunFlag(es, op.flag);
  },
  // A flag the game names (FlagDef.name) is given by its name, never its id (T5 r3, LN32 (3)). It is a thing the run
  // now holds: a reward "gives" it, and an order says to "gain" it, as gold and cards are gained (4d item 2: "When it
  // closes: Give Sorkin's pawn tickets" told the player to hand them over). A name keeps its article in lower case
  // mid-sentence ("gives a brass lamp pin").
  text(op, tc) {
    const name = tc.game.content.flags[op.flag]?.name;
    if (name !== undefined) return `${voiceOf(tc) === "it" ? "gives" : "gain"} ${articleDown(name)}`;
    return `${voiceOf(tc) === "it" ? "sets" : "set"} *${op.flag}*`;
  },
};

/** "A brass lamp pin" and "The special police's pay" mid-sentence: the leading article in lower case. */
function articleDown(name: string): string {
  return ["The ", "A ", "An "].some((w) => name.startsWith(w)) ? name[0]!.toLowerCase() + name.slice(1) : name;
}
