// The `meter` operation (V14). Unit: case track.
// Execute: takes n boxes off the rival's meter, never below 0; nothing with no meter or a full one, whose result has already happened (rule 61).
// Text, for example: take 1 box off the rival's meter; take 2 boxes off the rival's meter

import type { OpModule } from "@yard/core";
import { plural } from "@yard/core";

export const meter: OpModule<"meter"> = {
  execute(op, _ctx, es) {
    const m = es.enc.progress.meter;
    if (m === null || m.done || op.n <= 0) return;
    const after = Math.max(0, m.filled - op.n);
    if (after === m.filled) return;
    const delta = after - m.filled;
    m.filled = after;
    es.log.emit({ e: "meter", delta, after });
  },
  text(op) {
    return `take ${plural(op.n, "box", "boxes")} off the rival's meter`;
  },
};
