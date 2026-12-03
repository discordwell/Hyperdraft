// The `rewriteStep` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rules 44-45, 142: progress.rewriteStep with the acting enemy.
// Text, for example: rewrite step 2 to 3 of lens

import type { OpModule } from "@yard/core";
import { notImplemented } from "@yard/core";

export const rewriteStep: OpModule<"rewriteStep"> = {
  execute(op, ctx, es) {
    notImplemented("rewriteStep.execute");
  },
  text(op, tc) {
    return notImplemented("rewriteStep.text");
  },
};
