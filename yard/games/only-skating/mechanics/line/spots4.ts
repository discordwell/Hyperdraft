// The Last Park's own place (spots.ts, spot-verbs.ts): what the last boss does with a landing that puts him down
// (mechanics/line/park.ts, and on Hard tolls.ts, which do it), said on the board from the first turn, on the button that would
// do it and in the wiki. Its numbers are content/park-level.ts's.

import { PARK_LEVEL } from "../../content/park-level.ts";
import { atHer, cardsOut, hitsWith, isRising, turnsTop } from "./park.ts";
import { numberWord, ofHit, shareWord, tollsSaid } from "./say.ts";
import { type SpotRow, costs, figure, isHard } from "./spot-verbs.ts";
import { tollView } from "./tolls.ts";

const at = (hard: boolean) => PARK_LEVEL[hard ? "hard" : "regular"];
/** The four things it takes on Hard. */
const FOUR = PARK_LEVEL.hard.tolls!;

const hardRule = `It stands up ${numberWord(at(true).parts.length)} times: as you bring it out of her, and each time you put it down. No landing reaches it before your next turn, and it keeps the cards of that landing for a turn. As your next turn starts, with your new cards in hand, you give it one of four things, and each of them only once: ${FOUR.flat} health; ${FOUR.trick} health for each trick in the line that put it down; ${shareWord(1 / FOUR.share)} of the health you have; or ${ofHit(FOUR, "the hit it shows")}, and then it makes no move that turn. Block stops none of it. The landing that wins the fight costs nothing.`;

export const SPOTS4: Readonly<Record<string, SpotRow>> = {
  "a4-park": {
    says: (hard) => (hard ? "Each time it gets up you give it one of four things, each only once." : "Each time it gets up it hits you with every card you landed or still hold."),
    ahead: (hard) => (hard ? `Each time it gets up you give it one of these, each once: ${tollsSaid(FOUR)}.` : "Each time it gets up it hits you with every card you landed or still hold."),
    rule: (hard) => hard ? hardRule : `It stands up ${numberWord(at(hard).parts.length)} times, and no landing reaches it before your next turn. Each time, and when you bring it out of her, it hits you with the cards of that landing, which it keeps for a turn, and with those still in your hand: ${at(hard).card} health for each, and Block doesn't stop it.`,
    more: (hard) => hard ? `It gets up ${numberWord(at(hard).parts.length)} times and asks as your next turn starts, past your Block. No landing reaches it till then, and it keeps the cards you land till that turn ends.` : `It gets up ${numberWord(at(hard).parts.length)} times, each time for ${at(hard).card} health a card, past your Block. No landing reaches it till your next turn, and it keeps those you landed till that ends.`,
    name: "It keeps them",
    thing: "receiver",
    sign: (h, fight) => {
      // On Hard: how often it gets up still, and that it takes health for that; what it takes is under the pointer, one by one (client/tolls.tsx).
      if (h) {
        const left = fight === null ? at(h).parts.length : (tollView(fight.es, fight.s)?.left.length ?? 0);
        return left === 0 ? figure(null) : figure(`×${left}`, [{ does: "costs" }, { does: "up" }]);
      }
      const cards = fight === null ? 0 : ((out) => out.takes.length + out.hand.length)(cardsOut(fight.es, fight.s.cards));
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
      ...(s.reached > 0 && atHer(es)?.uid === uid ? [{ id: "turns_top", name: "At Most", says: isHard(es) ? `Its move takes no more than ${turnsTop(es, s)} health off you this turn.` : `You lose no more than ${turnsTop(es, s)} health to it this turn.` }] : []),
    ],
    landCosts: ({ es, s }, { keeps }) => {
      if (keeps === undefined) return null;
      // Regression (2026-12-25): a card of the line that had come round again and lay in her hand hit her twice.
      const n = hitsWith(es, s, keeps.n + es.enc.piles.hand.length - keeps.hand.length);
      if (n <= 0) return null;
      // Where its turn has a top, no more of them hit her than it has room for: those she lands first (park.ts `throwsThem`).
      const strike = Math.ceil(n / at(isHard(es)).card);
      const landed = Math.min(keeps.n, strike), hand = strike - landed;
      const cards = (of: number): string => (of === 1 ? "the card" : `the ${numberWord(of)} cards`);
      const with_ = [...(landed === 0 ? [] : [`${cards(landed)} you land`]), ...(hand === 0 ? [] : [landed === 0 ? `${cards(hand)} in your hand` : `the ${numberWord(hand)} in your hand`])].join(" and ");
      return { n, noHit: true, says: `It hits you with ${with_} for ${n}.`, cards: { landed, hand } };
    },
  },
};
