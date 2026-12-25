// SCP-9404 (2026-12-24): one sees it once, and then it stands behind something else, so while it is loose his turn is laid out by turns, a
// card he aims and then one he doesn't. The rule is Dr. Gears's of 2026-12-22, turned round twice that day: everyone waited for it,
// which cost more than it gave, and then it went in last, which changed no turn at all for somebody who knew it.

import type { Foe } from "./foe.ts";

/** `own.aimed`: 1 while the last card he played this turn was one he aims. */
const said = (aimed: boolean) => ({ aimed: aimed ? 1 : 0 });

/** While it is loose no two cards he aims go in a row; `why`: why the second cannot be played now, said after "cannot play:" and on the card's hover. */
export const notTwoAimed = (why: string): Pick<Foe, "enters" | "starts" | "done" | "shuts"> => ({
  enters: (x) => void (x.me.own = said(false)),
  starts: (x) => void (x.me.own = said(false)),
  done: (x, { card }) => {
    if (card !== null) x.me.own = said(card.aimed);
  },
  shuts: (x, card) => (!x.inside && card.aimed && x.me.own?.["aimed"] === 1 ? why : null),
});

export const LOST_SIGHT = "You've lost sight of it: play a card you don't aim first";

export const hider: Foe = {
  about: "Bigger than a bear, and nobody has ever seen all of it. Today it's behind a doctor.",
  says: () => "While it's loose, you can't aim two cards in a row: you lose sight of it.",
  more: [
    "After a card you aim, play one you don't, and then you can aim again. It's the same whoever you aim at.",
    "Your turn's first card can be either.",
    "Once it's in the cage you can aim any card.",
  ],
  ...notTwoAimed(LOST_SIGHT),
};
