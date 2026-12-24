// Dips on the Trolley (fights.md 6): they are after your wallet. What gets past your Block comes out of your gold, so much a
// point, and out of your health only when that is gone.

import type { EncSim } from "@yard/core";
import { gainGold } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

const priceOf = (es: EncSim): number => (roomOf(es).rule as unknown as { readonly price: number }).price;

/** What a gold piece is worth to a test player, in health. */
const GOLD = 0.2;

export const walletRule: RoomRule = {
  id: "the_wallet",
  beforeBlock: (es, _s, { amount }) => {
    const past = Math.max(0, amount - es.enc.player.block), price = priceOf(es);
    const points = Math.min(past, Math.ceil(es.run.gold / price));
    if (points === 0) return { pass: amount, block: true };
    const gold = Math.min(es.run.gold, points * price);
    gainGold(es, -gold);
    return { pass: amount - points, block: true, gold };
  },
  carries: true,
  value: (es) => GOLD * es.run.gold,
};
