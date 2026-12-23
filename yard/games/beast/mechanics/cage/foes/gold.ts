// The Thing in Gold (2026-12-22): it grants a wish a turn. The first card he plays comes back to his hand, and playing it
// again is what makes it hit harder, so the question is which card is worth having twice, and how often.

import type { FoeState } from "../../types.ts";
import type { Foe } from "./foe.ts";

/** What each of its hits grows by as he plays the card it handed back. */
const HARDER = { regular: 1, hard: 2 } as const;
const harder = (hard: boolean): number => (hard ? HARDER.hard : HARDER.regular);

// Its own state (`me.own`): `card`, the card it has handed back this turn, by uid, and `hits`, what its hits have grown by
// this fight.
const grown = (me: FoeState): number => me.own?.["hits"] ?? 0;

export const gold: Foe = {
  // The critic's words, asked for as they stand (2026-12-22).
  says: (hard) => `It hands back your first card each turn. Play that card again and the thing hits ${harder(hard)} harder.`,
  more: [
    "The card comes back as it is done, with all it did. Leave it in your hand and the thing hits no harder.",
    "Each of its hits grows, each time you play that card again, and stays grown for the fight, after it gets out of the cage too.",
    "The second time you play it, it goes to your discard pile as usual.",
    "A card used up as you play it does not come back, and your next card does not in its place.",
    "It hands nothing back from inside the cage, so the card that makes it run in does not come back. Nothing you play makes it hit harder in there.",
    "Two of them hand back one card a turn between them, and only the one that did hits harder for it.",
  ],
  at: {
    turnStart: ({ me }) => {
      me.own = { hits: grown(me) };
    },
  },
  done: (x, { card }) => {
    const { s, me, uid } = x;
    if (card === null || x.inside) return;
    if (me.own?.["card"] === card.uid) {
      me.own = { ...me.own, hits: grown(me) + harder(x.hard) };
      return x.sign("harder", { thing: uid }, harder(x.hard));
    }
    const first = (s.fam?.turn?.plays ?? 0) === 0;
    const wished = Object.values(s.foes ?? {}).some((y) => y.ask === me.ask && y.own?.["card"] !== undefined);
    if (!first || wished || card.usedUp) return;
    me.own = { hits: grown(me), card: card.uid };
    x.sign("handsBack", { card: card.uid });
  },
  // Asked with the card counted among the turn's: 1 as the first is done, more as he plays it again.
  handsBack: ({ s, me }, card) => me.own?.["card"] === card && (s.fam?.turn?.plays ?? 0) === 1,
  blow: ({ me }, as) => ({ amount: as.amount + grown(me), times: as.times }),
};
