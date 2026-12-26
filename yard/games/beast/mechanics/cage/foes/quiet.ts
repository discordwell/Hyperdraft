// ●●|●●●●●|●●|● (2026-12-22; its plate shows the signs and never the number, as its entry does): it takes his noise on its own side of the bars, so where it stands says who can hear him.

import { cageHears } from "../../types.ts";
import { sideHears } from "../this-turn.ts";
import type { Foe } from "./foe.ts";

export const quiet: Foe = {
  // 2026-12-22, the coordinator's words: "in the cage", as the wiki calls a thing caged only once a door has shut on it.
  says: () => "It takes sound: while it's loose, nothing loose hears you, and while it's in the cage, nothing in there does.",
  more: [
    "Noise is the Fright a card's Loud gives. It takes all of it on its own side of the cage's bars, its own share too.",
    "What the card itself does still lands: Fright on one thing, or on every loose thing.",
    "Cards that count this turn's Loud still count it, and other things that need you to be loud still know you were.",
    "The card that runs it in is still taken outside. The next one is heard outside, and taken in the cage.",
  ],
  at: {
    hears: (x, p) => (x.inside === x.s.inCage.includes(p.th.uid) ? 0 : p.n),
    // A cage that does not hear it leaves nothing to eat in there: Earplugs, Hold It In's better face, Wall of Sound; and so with
    // either side while one on the other alone hears him (Louder!).
    afterNoise: (x, p) => {
      if (sideHears(x.s, x.inside) && (!x.inside || cageHears(x.s, x.ctx))) x.sign(x.inside ? "eatsInside" : "eatsOutside", { thing: x.uid }, p.landed);
    },
  },
};
