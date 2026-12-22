// The `forfeit` operation. Execute: the case closes now, as passed (rule 181), and pays nothing (run/rewards.ts closeCase).
// Text: the case closes and pays you nothing

import type { OpModule } from "../rules.ts";

export const forfeit: OpModule<"forfeit"> = {
  execute(_op, _ctx, es) {
    if (es.enc.outcome !== null) return;
    es.enc.forfeit = "all";
    es.enc.outcome = "victory";
  },
  text: () => "the case closes and pays you nothing",
};
