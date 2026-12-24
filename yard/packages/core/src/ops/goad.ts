// The `goad` operation (Crack Wise). Unit: operations and text.
// Execute: every enemy you could touch who is about to do something other than attack you shows the next blow of his own
// order instead (engine/intents.ts `nextBlow`) and strikes it at the end of this turn. The move he gave up is lost, and his
// order stands. One who is just in, Hesitates or has no blow keeps what he shows. A blow you asked for holds no closing case
// open (`turned`).
// Text: every enemy about to do something else attacks you instead, if it can

import type { OpModule } from "../rules.ts";
import { aboutToAttack, intentHidden, nextBlow } from "../engine/intents.ts";
import { touchable } from "../engine/lookup.ts";
import { showMove } from "./changeIntent.ts";

export const goad: OpModule<"goad"> = {
  execute(_op, _ctx, es) {
    let swung = 0;
    for (const e of touchable(es)) {
      if (e.intent === null || e.intent.hesitate || e.justIn || aboutToAttack(es, e)) continue;
      const blow = nextBlow(es, e);
      if (blow === null || !showMove(es, e.uid, blow, intentHidden(es, e.uid) ? {} : { goaded: true })) continue;
      e.intent.turned = true;
      swung += 1;
    }
    es.enc.turnState.goaded = swung;
  },
  text: () => "every enemy about to do something else attacks you instead, if it can",
};
