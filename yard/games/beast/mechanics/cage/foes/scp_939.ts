// SCP-939, the second of Act 1's bosses (2026-12-24, the owner's page of bosses: "It has no eyes and hunts by sound. It
// attacks once for every loud card you played this turn. After a quiet turn it cannot find you."). So every Loud card is
// weighed against a bite before it is played, and the sign over its head counts them up as they are.
// 2026-12-24, as asked: later on it hears his breath as well, a bite more each turn, for two of forty beginner's runs on
// Hard stood before it for more than a hundred turns with nothing Loud to play. A strong deck is through in 4.5 turns.

import type { FoeState } from "../../types.ts";
import { hearsCards } from "../this-turn.ts";
import type { Foe } from "./foe.ts";

/** The word on its hits (core `AttackOp.flags`): one for each Loud card he played this turn. */
export const EACH_LOUD = "loud";

/**
 * The first turn it hears him breathe in: one bite in that turn, two in the next, and so on. From turn 7 it asked for a
 * deck a first run often has not got yet: of 33 fights on Hard with the decks of eleven beginners, a good player won 7.
 * From turn 12 it wins 23, the strong decks notice neither, and the fight still ends by turn 16 (2026-12-24).
 */
export const BREATH_FROM = 12;
/** The word on its hits for those of them that are for his breath, with how many: "breath:2". */
const BREATH = "breath:";
/** How many of its hits are for his breath, off the words on them. */
export const breathIn = (flags: readonly string[]): number => Number(flags.find((f) => f.startsWith(BREATH))?.slice(BREATH.length) ?? 0);
/** The words on its hits in the text game, after the number and the count. */
export const bitesSay = (flag: string): string | null => (flag === EACH_LOUD ? "once for each Loud card you play this turn" : flag.startsWith(BREATH) ? `${breathIn([flag])} for your breath` : null);

// Its own state (`me.own`): `heard`, the Loud cards it has heard this turn, and `breath`, its bites this turn for his breath.
const heard = (me: FoeState): number => me.own?.["heard"] ?? 0;
const breath = (me: FoeState): number => me.own?.["breath"] ?? 0;

export const scp939: Foe = {
  says: () => "It has no eyes and hunts by sound: it bites you once for each Loud card you play this turn.",
  more: [
    "Over its head stand what one bite takes and how many bites it has for you this turn.",
    `Before turn ${BREATH_FROM}, it can't find you after a turn without a Loud card, so it only searches.`,
    // The coordinator's words (2026-12-24).
    `From turn ${BREATH_FROM} it hears you breathe: one bite more each turn.`,
    `So turn ${BREATH_FROM} starts with one bite and turn ${BREATH_FROM + 1} with two, and each Loud card is one more.`,
    "A Loud card is one bite however loud it is, and even where it frightens nobody. One whose noise something took away is none.",
    "It hears you from inside the cage too, so if the cage bursts it bites for all it has heard.",
    "It counts your Loud cards from none again each turn.",
    "A card it can't hear, because only another thing hears you or your noise stays out of the cage, is no bite.",
  ],
  at: {
    turnStart: ({ me }, { turn }) => {
      me.own = { heard: 0, breath: Math.max(0, turn - BREATH_FROM + 1) };
    },
  },
  done: ({ me, s, uid }, { landed, in: caged }) => {
    if (landed > 0 && hearsCards(s, uid, caged.includes(uid))) me.own = { ...me.own, heard: heard(me) + 1 };
  },
  blow: ({ me }, as) => ({ amount: as.amount, times: heard(me) + breath(me), counting: true, ...(breath(me) === 0 ? {} : { flags: [...as.flags, `${BREATH}${breath(me)}`] }) }),
};
