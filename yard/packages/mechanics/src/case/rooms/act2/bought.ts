// Benny's Envelope (fights.md 6): it is money, and it is for you. Take it and you go slow for him: one energy and one card
// fewer to spend on the turn after. Tell him no, and he keeps it.

import type { EncSim } from "@yard/core";
import { keep } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** The turn you are paid to go slow in. */
type Slow = { readonly on: number };

const LESS = 1;
const slow = (es: EncSim, s: Slow | null): boolean => s?.on === es.enc.turn;

export const boughtRule: RoomRule<Slow | null> = {
  id: "bought",
  hears: {
    bought: {
      apply: (es, _s, n, by) => {
        es.run.gold += n;
        es.log.emit({ e: "gold", delta: n, after: es.run.gold });
        keep(es, { on: es.enc.turn + 1 });
        if (by !== null) es.enc.delayed.push({ effect: [{ op: "gainEnergy", n: -LESS }], source: { src: "enemy", enemy: by }, turn: es.enc.turn + 1 });
      },
      text: (n) => `gives you ${n} gold, and next turn you have ${LESS} less energy and spend ${LESS} card fewer`,
    },
  },
  spendLimit: (es, s, n) => (slow(es, s) ? Math.max(0, n - LESS) : n),
  observe: (es, s) => (slow(es, s) ? { short: "Paid to go slow" } : null),
};
