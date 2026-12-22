// The Coiled Shell-Beast (2026-12-22): the first card or standing thing to strike it each Work gets in with all its
// hits, and the shell is shut to every other until the foes act.

import type { Foe, FoeCtx } from "./foe.ts";

/** Which count a hit falls in: 1 for the Work, 0 for the foes' turn and what strikes as Wren's next turn starts (Get Behind the Wall). */
const countOf = (x: FoeCtx): number => (x.es.enc.phase === "player" && x.me.own?.["turn"] === x.es.enc.turn ? 1 : 0);

/** Wren's turn is under way, and nothing has struck it. */
const open = (x: FoeCtx): void => {
  x.me.own = { turn: x.es.enc.turn };
};

export const shell: Foe = {
  says: () => "Only the first card to strike it each Work gets in.",
  more: [
    "A thing that stands counts as a card does. The first to strike it gets in with all its hits, however often it fires, and also if a hit only strikes off its Guard.",
    "Every other hit on it is stopped until the foes act: it takes no health and no Guard, and what comes with the hit is lost. The card still counts as laid. Burst the Vein strikes after the Work, so any striker before it shuts it out.",
    "Cracks bite through the shell. When the foes act the count begins anew, for a Buttress that hits back.",
  ],
  enters: open,
  readies: open,
  lets: (x, hit) => {
    const count = countOf(x);
    const own = x.me.own?.["count"] === count ? x.me.own : { turn: x.me.own?.["turn"] ?? 0, count, first: hit.card };
    x.me.own = own;
    if (own["first"] === hit.card) return hit.amount;
    // Said once for a card's run of hits.
    if (own["out"] !== hit.card) x.sign("stops", { card: hit.card }, 0);
    x.me.own = { ...own, out: hit.card };
    return 0;
  },
};
