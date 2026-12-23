// Benny's Envelope (fights.md 6): a drink, and then money, and it is for you. Take it and you go slow for him: on the turn
// after you spend one card and no more, and have one energy less. Tell him no, and he keeps it.

import type { EncSim } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The turn you are paid to go slow in. */
type Slow = { readonly on: number };

/** All you spend in a slow turn: never less, for one card spent always gets the case on. */
const ONE = 1;
const slow = (es: EncSim, s: Slow | null): boolean => s?.on === es.enc.turn;

export const boughtRule: RoomRule<Slow | null> = {
  id: "bought",
  hears: {
    bought: {
      apply: (es, _s, n) => {
        es.run.gold += n;
        es.log.emit({ e: "gold", delta: n, after: es.run.gold });
      },
      text: (n) => `gives you $${n}`,
    },
    // `n`: the energy you go without.
    slow: {
      apply: (es, _s, n, by) => {
        keep(es, { on: es.enc.turn + 1 });
        if (by !== null) es.enc.delayed.push({ effect: [{ op: "gainEnergy", n: -n }], source: { src: "enemy", enemy: by }, turn: es.enc.turn + 1 });
      },
      text: (n) => `next turn you have ${n} less energy and spend only ${ONE} card`,
    },
  },
  spendLimit: (es, s, n) => (slow(es, s) ? Math.min(n, ONE) : n),
  observe: (es, s) => (slow(es, s) ? { short: "Going slow for Benny", sign: { n: 1 } } : null),
};
