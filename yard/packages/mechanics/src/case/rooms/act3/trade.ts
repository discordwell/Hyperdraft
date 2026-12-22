// The Funhouse (fights.md 74): the trade itself is the room's own move (core ops/trade.ts); this rule only tells the test
// players what is coming. The nearer the trade, the more his health is worth to you and the less your own.

import type { EnemyId } from "@yard/core";
import { tradedHealth } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** How much of the difference counts with so many turns' ends still to come before the trade: the case may be closed first. */
const COUNTS = [0.8, 0.5, 0.3];

export const tradeRule: RoomRule = {
  id: "trade",
  value: (es) => {
    const { who, every } = roomOf(es).rule as unknown as { readonly who: EnemyId; readonly every: number };
    const his = tradedHealth(es, who);
    return his === null ? 0 : (COUNTS[(every - (es.enc.turn % every)) % every] ?? 0) * (his - es.run.hp);
  },
};
