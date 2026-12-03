// The `setFlag` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 103: run.flags gets the flag once (run/flags.ts setFlag).
// Text, for example: set letter_burned

import type { OpModule } from "../rules.ts";
import { setFlag as setRunFlag } from "../run/flags.ts";

export const setFlag: OpModule<"setFlag"> = {
  execute(op, _ctx, es) {
    setRunFlag(es, op.flag);
  },
  text(op) {
    return `set ${op.flag}`;
  },
};
