// The Coiled Shell-Beast (2026-12-22): of the cards laid, the first to strike it each Work gets in with all its hits
// and shuts the shell to every other until the foes act. What was not laid this Work strikes it freely until it is
// shut, and never shuts it: a Struck Lode that struck first each Work shut the shell on her.

import type { Foe, FoeCtx } from "./foe.ts";

/** Wren's turn is under way, and nothing has shut the shell. */
const open = (x: FoeCtx): void => {
  x.me.own = { turn: x.es.enc.turn };
};

/** The card that shut it, by its uid; undefined while it is open, as it is in the foes' turn and as her next turn starts. */
const shutBy = ({ es, me }: FoeCtx) => (es.enc.phase === "player" && me.own?.["turn"] === es.enc.turn ? me.own["first"] : undefined);

export const shell: Foe = {
  says: () => "Of the cards you lay, only the first to strike it each Work gets in.",
  more: [
    "That card gets in with all its hits, however often it fires, and also if a hit only strikes off its Guard. It shuts the shell until the foes act.",
    "A thing that stands from an earlier Work strikes it freely until the shell is shut, and never shuts it. So does a card that strikes from your hand.",
    "Once it is shut every other hit on it is stopped: it takes no health and no Guard, and what comes with the hit is lost. The card still counts as laid. Burst the Vein strikes after the Work, so any laid striker before it shuts it out.",
    "Cracks bite through the shell. It is open when the foes act, for every Buttress that hits back.",
  ],
  enters: open,
  readies: open,
  lets: (x, hit) => {
    const first = shutBy(x);
    if (first === undefined && hit.laid) x.me.own = { ...x.me.own, first: hit.card };
    if (first === undefined || first === hit.card) return hit.amount;
    // Said once for a card's run of hits.
    if (x.me.own?.["out"] !== hit.card) x.sign("stops", { card: hit.card }, 0);
    x.me.own = { ...x.me.own, out: hit.card };
    return 0;
  },
};
