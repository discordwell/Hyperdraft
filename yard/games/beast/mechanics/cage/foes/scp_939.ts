// SCP-939, the second of Act 1's bosses (2026-12-24, the owner's page of bosses: "It has no eyes and hunts by sound. It
// attacks once for every loud card you played this turn. After a quiet turn it cannot find you."). So every Loud card is
// weighed against a bite before it is played, and the sign over its head counts them up as they are.
// 2026-12-25: silence is no hiding place for long. After two quiet turns running it hears him breathe, and comes a step nearer for each. Until then it
// did nothing at all to whoever played nothing Loud before turn 12: a strong player sat ten turns of sixteen without a card, and it
// was the best play there was. On Regular it takes three, from the same day on: with two it cost a quick player there 14 health where
// it had cost 10, and 63 of 100 came to Act 3 where 74 had.

import type { FoeState } from "../../types.ts";
import { hearsCards } from "../this-turn.ts";
import type { Foe } from "./foe.ts";

/** The word on its hits (core `AttackOp.flags`): one for each Loud card he played this turn. */
export const EACH_LOUD = "loud";

/** The quiet turns running that it takes to hear him breathe: from then on one bite more for each. */
export const QUIET_FOR = { regular: 3, hard: 2 } as const;
export const quietFor = (hard: boolean): number => (hard ? QUIET_FOR.hard : QUIET_FOR.regular);
/** The word on its hits for those of them that are for his breath, with how many: "breath:2". */
const BREATH = "breath:";
/** How many of its hits are for his breath, off the words on them. */
export const breathIn = (flags: readonly string[]): number => Number(flags.find((f) => f.startsWith(BREATH))?.slice(BREATH.length) ?? 0);
/** The words on its hits in the text game, after the number and the count. */
export const bitesSay = (flag: string): string | null => (flag === EACH_LOUD ? "once for each Loud card you play this turn" : flag.startsWith(BREATH) ? `at least ${breathIn([flag])} for your breath` : null);

// Its own state (`me.own`): `heard`, the Loud cards it has heard this turn; `quiet`, the turns running before this one in which it heard none.
const heard = (me: FoeState): number => me.own?.["heard"] ?? 0;
const quiet = (me: FoeState): number => me.own?.["quiet"] ?? 0;
/** The bites it has for his breath this turn, one for each step it has come nearer. A Loud card covers it: it bites for the more of the two. */
const breath = (me: FoeState): number => me.steps ?? 0;

export const scp939: Foe = {
  says: (hard) => `It bites once for each Loud card you play. Stay quiet ${hard ? "two" : "three"} turns running, and it hears you breathe.`,
  more: [
    "It has no eyes and hunts by sound. Over its head stand what one bite takes and how many bites it has for you this turn.",
    "After a quiet turn it only searches, until it hears you breathe. From then on it's a step nearer each turn, and has a bite for you before you play a card, then two, and so on.",
    "A Loud card covers your breathing: it bites for your Loud cards or for your breath, whichever is more, and next turn it has to start listening again.",
    "A Loud card is one bite however loud it is, and even where it frightens nobody. One whose noise something took away is none.",
    "It hears you from inside the cage too, so if the cage bursts it bites for all it has heard.",
    "A card it can't hear, because only another thing hears you or your noise stays out of the cage, is no bite.",
  ],
  at: {
    turnStart: ({ me, hard }, { turn }) => {
      const now = turn > 1 && heard(me) === 0 ? quiet(me) + 1 : 0, steps = now - quietFor(hard) + 1;
      me.own = { heard: 0, quiet: now };
      if (steps > 0) me.steps = steps;
      else delete me.steps;
    },
  },
  done: ({ me, s, uid }, { landed, in: caged }) => {
    if (landed > 0 && hearsCards(s, uid, caged.includes(uid))) me.own = { ...me.own, heard: heard(me) + 1 };
  },
  blow: ({ me }, as) => ({ amount: as.amount, times: Math.max(heard(me), breath(me)), counting: true, ...(breath(me) === 0 ? {} : { flags: [...as.flags, `${BREATH}${breath(me)}`] }) }),
};
