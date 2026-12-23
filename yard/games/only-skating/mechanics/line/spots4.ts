// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with a landing that puts him down
// (mechanics/line/park.ts, which does it), said on the board from the first turn, on the button that would do it and in the
// wiki. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { atHer, hitsWith, isRising, turnsTop } from "./park.ts";
import { numberWord } from "./say.ts";
import type { SpotRow } from "./spot-verbs.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: "The Receiver gets up and hits you with every card you have out.",
    rule: (hard) => `It stands up ${numberWord(at(hard).parts.length)} times, and no landing reaches it before your next turn. Each time, and when you bring it out of her, it hits you with the cards of that landing, which it keeps for a turn, and with those still in your hand: ${at(hard).card} health for each, and Block doesn't stop it.`,
    name: "It keeps them",
    thing: "receiver",
    pays: [],
    place: true,
    allFight: true,
    last: true,
    out: ({ es, s }, uid) => isRising(es, s, uid),
    stands: ({ es, s }, uid) => [
      ...(isRising(es, s, uid) ? [{ id: "standing_up", name: "Standing Up", says: "No landing reaches it before your next turn." }] : []),
      ...(s.reached > 0 && atHer(es)?.uid === uid ? [{ id: "turns_top", name: "At Most", says: `It takes no more than ${turnsTop(es, s)} health this turn.` }] : []),
    ],
    landCosts: ({ es, s }, { keeps }) => {
      if (keeps === undefined) return null;
      const held = es.enc.piles.hand.length;
      const n = hitsWith(es, s, keeps + held);
      const cards = (of: number): string => (of === 1 ? "the card" : `the ${numberWord(of)} cards`);
      const with_ = [...(keeps === 0 ? [] : [`${cards(keeps)} you land`]), ...(held === 0 ? [] : [keeps === 0 ? `${cards(held)} in your hand` : `the ${numberWord(held)} in your hand`])].join(" and ");
      return n === 0 ? null : { n, noHit: true, says: `It hits you with ${with_} for ${n}.` };
    },
  },
};
