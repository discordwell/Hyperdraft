// Rosa Hears Things (fights.md 6): the drinks are on you. As each of your turns ends everybody standing has one, if you
// can still pay for it, and a man with a drink in him talks: each one puts 1 on the case.

import type { EncSim } from "@yard/core";
import { emitMech, gainGold } from "@yard/core";
import { fillWilds } from "../../spend.ts";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What one drink is. */
const priceOf = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly price: number }).price;

/** How many of them get one as things stand. */
const served = (es: EncSim): number => Math.min(es.enc.enemies.length, Math.floor(es.run.gold / priceOf(es)));

export const roundsRule: RoomRule = {
  id: "rounds",
  hooks: {
    turnEnd: (es) => {
      const [n, price] = [served(es), priceOf(es)];
      if (n === 0) return;
      gainGold(es, -n * price);
      emitMech(es, "case", "round", n, () => `${n === 1 ? "One of them has" : `${n} of them have`} a drink on you: $${n * price}, and ${n} on the case.`);
      fillWilds(es, n);
    },
  },
  observe: (es) => {
    const n = served(es);
    return { short: n === 0 ? (es.enc.enemies.length === 0 ? "Nobody left to drink" : "You can't stand a round") : `${n} ${n === 1 ? "drink" : "drinks"} on you: $${n * priceOf(es)}`, sign: n === 0 ? { off: true } : { n: `$${n * priceOf(es)}` } };
  },
};
