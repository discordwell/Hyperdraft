// The `meter` operation (V14). Unit: case track.
// Execute: takes n boxes off the rival's meter, never below 0; nothing with no meter. A full meter goes down too, and its
// result, which has happened, never happens again (rule 61; Her Mark 4b ruling 9: a Scene's drain lowers the water
// whether or not it filled, rule 60). Any source: a card (Beat Him to It) or a Scene's action (Sluice Gate Nine's Draining).
// Text, for example: take 1 box off the rival's meter; take 2 boxes off the rival's meter

import type { OpModule } from "@yard/core";
import { plural, voiceOf } from "@yard/core";

export const meter: OpModule<"meter"> = {
  execute(op, _ctx, es) {
    const m = es.enc.progress.meter;
    if (m === null || op.n <= 0) return;
    const after = Math.max(0, m.filled - op.n);
    if (after === m.filled) return;
    const delta = after - m.filled;
    m.filled = after;
    es.log.emit({ e: "meter", delta, after, ...(op.page === true ? { page: true as const } : {}) });
  },
  text(op, tc) {
    if (op.page === true) return voiceOf(tc) === "it" ? "starts a new page" : "start a new page";
    return `take ${plural(op.n, "box", "boxes")} off the rival's meter`;
  },
};
