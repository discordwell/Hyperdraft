// The `flee` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rule 58: encounter.defeatEnemy(how: fled), then encounter.settle.
// Text, for example: flees

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const flee: OpModule<"flee"> = {
  execute(op, ctx, es) {
    notImplemented("flee.execute");
  },
  text(op, tc) {
    return notImplemented("flee.text");
  },
};
