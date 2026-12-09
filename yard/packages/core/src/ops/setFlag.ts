// The `setFlag` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 103: run.flags gets the flag once (run/flags.ts setFlag).
// Text, for example: set *letter_burned* (an order, as a rival's result); sets *cufflink* (about the step, as a reward)
//
// The flag prints as its id in italics, as the bible writes flags.

import type { OpModule } from "../rules.ts";
import { setFlag as setRunFlag } from "../run/flags.ts";
import { voiceOf } from "../text/grammar.ts";

export const setFlag: OpModule<"setFlag"> = {
  execute(op, _ctx, es) {
    setRunFlag(es, op.flag);
  },
  // A flag the game names (FlagDef.name) is given by its name, never its id (T5 r3, LN32 (3)).
  text(op, tc) {
    const name = tc.game.content.flags[op.flag]?.name;
    if (name !== undefined) return `${voiceOf(tc) === "it" ? "gives" : "give"} ${name}`;
    return `${voiceOf(tc) === "it" ? "sets" : "set"} *${op.flag}*`;
  },
};
