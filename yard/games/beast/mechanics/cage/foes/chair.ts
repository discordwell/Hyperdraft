// The Researcher (2026-12-22): he never panics, he passes the spare Fright on to the next in the row, so a big scare on
// something small is not wasted and it matters which one he hits.

import type { Foe, FoeCtx } from "./foe.ts";

/** Says what he has passed on since it last did, one number for each thing it went to (`me.own`, by uid). */
function tell(x: FoeCtx): void {
  for (const [to, n] of Object.entries(x.me.own ?? {})) x.sign("rolls", { thing: Number(to) }, n);
  delete x.me.own;
}

export const chair: Foe = {
  says: () => "Fright past what he breaks at is no extra push: he passes it on to the next in the row.",
  more: [
    "That is the next loose one behind him, or the nearest one in front if nobody is behind. With nobody else loose, that Fright is gone.",
    "In the cage he does the same from his place in the row, so your noise goes through him to the next one.",
    "A Researcher who has passed Fright on does not get it back.",
    "It's still your card's Fright, but it's no card aimed at the one it lands on.",
    "He passes on even what your card would send somewhere else itself. A card with no Fright to spare leaves him nothing to pass.",
  ],
  passes: (x, past, to) => {
    const row = x.port.things().map((th) => th.uid);
    const next = to.find((th) => row.indexOf(th.uid) > row.indexOf(x.uid)) ?? to.at(-1);
    if (next === undefined) return null;
    x.me.own = { ...x.me.own, [next.uid]: (x.me.own?.[next.uid] ?? 0) + past };
    // A card's act, its hits and its noise are one number, said as it is done; a noise that is no card's says its own.
    if (x.s.whole === undefined) tell(x);
    return next.uid;
  },
  done: tell,
  falls: tell,
};
