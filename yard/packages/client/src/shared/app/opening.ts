// The run's first hand, dealt as its opening lifts. The engine deals it as the run is made, before there is a page to see
// it on; every other fight's is dealt on the page, and this one the same way.

import type { EventBlock, View } from "@yard/core";

/** The view before the hand in `view` was dealt, and the deal; null where no hand is held. */
export function firstDeal(view: View): { readonly from: View; readonly events: readonly EventBlock[] } | null {
  const enc = view.encounter;
  if (enc === null || enc.hand.length === 0) return null;
  const { hand } = enc;
  const paired = hand.filter((h) => h.paired).map((h) => h.uid);
  return {
    from: { ...view, encounter: { ...enc, hand: [], unseen: [...enc.unseen, ...hand.map((h) => h.uid)].sort((a, b) => a - b) } },
    events: [
      {
        block: "turnStart",
        label: "",
        children: [
          ...hand.flatMap((h, index) => [
            { e: "cardMoved" as const, card: h.uid, from: "unseen" as const, to: "hand" as const, index },
            ...(h.miss === true || h.dead === true ? [{ e: "marked" as const, card: h.uid, miss: h.miss === true, dead: h.dead === true }] : []),
          ]),
          ...(paired.length > 0 ? [{ e: "paired" as const, cards: paired }] : []),
        ],
      },
    ],
  };
}
