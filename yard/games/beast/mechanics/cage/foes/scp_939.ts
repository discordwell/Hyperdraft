// SCP-939, the second of Act 1's bosses (2026-12-24, the owner's page of bosses: "It has no eyes and hunts by sound. It
// attacks once for every loud card you played this turn. After a quiet turn it cannot find you."). So every Loud card is
// weighed against a bite before it is played, and the sign over its head counts them up as they are.

import type { FoeState } from "../../types.ts";
import { hearsCards } from "../this-turn.ts";
import type { Foe } from "./foe.ts";

/** The word on its hits (core `AttackOp.flags`): one for each Loud card he played this turn. */
export const EACH_LOUD = "loud";
/** The same in the text game, after the number and the count. */
export const EACH_LOUD_SAYS = "once for each Loud card you play this turn";

// Its own state (`me.own`): `heard`, the Loud cards it has heard this turn.
const heard = (me: FoeState): number => me.own?.["heard"] ?? 0;

export const scp939: Foe = {
  says: () => "It has no eyes and hunts by sound: it bites you once for each Loud card you play this turn.",
  more: [
    "Over its head stand what one bite takes and how many Loud cards it has heard this turn.",
    "After a turn without a Loud card it can't find you, so it only searches.",
    "A Loud card is one bite however loud it is, and even where it frightens nobody. One whose noise something took away is none.",
    "It hears you from inside the cage too, so if the cage bursts it bites for every one of them.",
    "It starts from none again each turn.",
    "A card it can't hear, because only another thing hears you or your noise stays out of the cage, is no bite.",
  ],
  at: {
    turnStart: ({ me }) => {
      me.own = { heard: 0 };
    },
  },
  done: ({ me, s, uid }, { landed, in: caged }) => {
    if (landed > 0 && hearsCards(s, uid, caged.includes(uid))) me.own = { heard: heard(me) + 1 };
  },
  blow: ({ me }, as) => ({ amount: as.amount, times: heard(me), counting: true }),
};
