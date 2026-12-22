// The Head of the Table (2026-12-22): it takes one point at a time, so while it is loose his turn is laid out by turns, a
// card he aims and then one he doesn't. Turned round twice the same day: everyone waited for it, which cost more than it
// gave, and then it went in last, which changed no turn at all for somebody who knew it.

import type { Foe } from "./foe.ts";

/** `own.aimed`: 1 while the last card he played this turn was one he aims. */
const said = (aimed: boolean) => ({ aimed: aimed ? 1 : 0 });

/** Why an aimed card cannot be played now, said after "cannot play:" and on the card's hover. */
export const NOT_TWICE = "the Head of the Table takes one thing at a time: play a card you don't aim first";

export const head: Foe = {
  says: () => "One thing at a time: while it's loose, you can't aim two cards in a row.",
  more: [
    "After a card you aim, play one you don't, and then you can aim again.",
    "Your turn's first card can be either.",
    "Once it's in the cage the rest of your hand is free, so it pays to scare it in first.",
  ],
  enters: (x) => void (x.me.own = said(false)),
  starts: (x) => void (x.me.own = said(false)),
  done: (x, { card }) => {
    if (card !== null) x.me.own = said(card.aimed);
  },
  shuts: (x, card) => (!x.inside && card.aimed && x.me.own?.["aimed"] === 1 ? NOT_TWICE : null),
};
