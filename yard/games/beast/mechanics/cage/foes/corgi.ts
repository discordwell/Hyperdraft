// SCP-3097 (2026-12-24): whatever he throws at somebody else, every other one of them runs after, and it has grown by the time it
// is back. So an aimed card frightens more with them about, and each makes them harder to hold: he aims a few big ones, or
// at nobody.

import type { Foe } from "./foe.ts";

/** What a throw brings: the Fright where the card went, and how much harder it pushes from then on. */
export const FETCH = { fright: 3, push: 1 } as const;

export const corgi: Foe = {
  about: "Somebody threw a stick that got bigger as it flew. So did every dog that ran after it.",
  says: () => `Aim at anyone else and it fetches: ${FETCH.fright} more Fright there, and it pushes ${FETCH.push} harder.`,
  more: [
    "Every loose one but the one you aimed at fetches, once a card, however often the card hits.",
    "It fetches as the card is done. If the one you aimed at is in the cage by then, that Fright is extra push.",
    "A card you aim at nobody it lets go by, however loud, and in the cage it fetches nothing.",
    "It pushes that much harder until a door shuts on it. If it gets out, it's its own size again.",
  ],
  at: {
    aim: (x, { mine, th }) => {
      if (!mine && !x.inside) x.me.own = { ...x.me.own, after: th.uid };
    },
  },
  done: (x) => {
    const on = x.me.own?.["after"];
    if (on === undefined) return;
    delete x.me.own;
    // One that the card's own noise ran in has let go of it, and so has everybody where the card has shut its door on who he aimed at.
    if (x.inside || !x.port.things().some((th) => th.uid === on)) return;
    x.me.gathered = (x.me.gathered ?? 0) + FETCH.push;
    x.sign("fetches", { thing: on }, FETCH.fright);
    x.kit.frighten(on, FETCH.fright);
    x.kit.runIn();
  },
};
