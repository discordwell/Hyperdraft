// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with a landing that puts him down
// (mechanics/line/park.ts, which does it), said on the board from the first turn, on the button that would do it and in the
// wiki. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { hitsWith, isRising } from "./park.ts";
import { numberWord } from "./say.ts";
import type { SpotRow } from "./spot-verbs.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: "The Receiver keeps what puts it down, and hits you with it.",
    rule: (hard) => `It stands up ${numberWord(at(hard).parts.length)} times, and no landing reaches it before your next turn. Every card of the landing that puts it down, or brings it out of her, is its for a turn, and it hits you with them: ${at(hard).card} health for each, and Block doesn't stop it.`,
    name: "It keeps them",
    thing: "receiver",
    pays: [],
    place: true,
    allFight: true,
    out: ({ es, s }, uid) => isRising(es, s, uid),
    stands: ({ es, s }, uid) => (isRising(es, s, uid) ? [{ id: "standing_up", name: "Standing Up", says: "No landing reaches it before your next turn." }] : []),
    landCosts: ({ es }, { keeps }) => {
      const n = hitsWith(es, keeps ?? 0);
      return n === 0 ? null : { n, noHit: true, says: `It keeps ${keeps === 1 ? "the card" : `the ${numberWord(keeps!)} cards`} and hits you with ${keeps === 1 ? "it" : "them"} for ${n}.` };
    },
  },
};
