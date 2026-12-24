// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with a landing that puts him down
// (mechanics/line/park.ts, which does it), said on the board from the first turn, on the button that would do it and in the
// wiki. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { ask } from "./asks-lasts.ts";
import { atHer, hitsWith, isRising, turnsTop } from "./park.ts";
import { numberWord } from "./say.ts";
import { type SpotRow, costs, figure, isHard } from "./spot-verbs.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: ask("fewer") ? `Each time it gets up it hits you with every card you landed: ${PARK_LEVEL.hard.card} health each.` : ask("forgood") ? "The cards you put it down with are its own till the fight is over." : "Each time it gets up it hits you with every card you landed or still hold.",
    rule: (hard) => `It stands up ${numberWord(at(hard).parts.length)} times, and no landing reaches it before your next turn. Each time, and when you bring it out of her, it hits you with the cards of that landing, which it keeps for a turn, and with those still in your hand: ${at(hard).card} health for each, and Block doesn't stop it.`,
    more: (hard) => `It gets up ${numberWord(at(hard).parts.length)} times, and each of those cards costs you ${at(hard).card} health, past your Block. Then no landing reaches it till your next turn.`,
    name: "It keeps them",
    thing: "receiver",
    sign: (h, fight) => {
      const cards = fight === null ? 0 : fight.s.cards.length + (ask("fewer") ? 0 : fight.es.enc.piles.hand.length);
      const takes = fight === null ? at(h).card : hitsWith(fight.es, fight.s, cards);
      return figure(fight === null ? null : cards, [{ does: "up" }, ...(takes <= 0 ? [] : [costs(takes)])]);
    },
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
      const n = hitsWith(es, s, keeps + (ask("fewer") ? 0 : es.enc.piles.hand.length));
      if (n <= 0) return null;
      // Where its turn has a top, no more of them hit her than it has room for: those she lands first (park.ts `throwsThem`).
      const strike = Math.ceil(n / at(isHard(es)).card);
      const landed = Math.min(keeps, strike), hand = strike - landed;
      const cards = (of: number): string => (of === 1 ? "the card" : `the ${numberWord(of)} cards`);
      const with_ = [...(landed === 0 ? [] : [`${cards(landed)} you land`]), ...(hand === 0 ? [] : [landed === 0 ? `${cards(hand)} in your hand` : `the ${numberWord(hand)} in your hand`])].join(" and ");
      return { n, noHit: true, says: `It hits you with ${with_} for ${n}.`, cards: { landed, hand } };
    },
  },
};
