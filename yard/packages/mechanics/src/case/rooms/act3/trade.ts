// The Funhouse (fights.md 74): the trade itself is the room's own move (core ops/trade.ts); this rule only tells the test
// players what is coming. The nearer the trade, the more his health is worth to you and the less your own.

import type { EnemyId } from "@yard/core";
import { tradedHealth } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { Left, RoomRule } from "../rule.ts";

/** How much of the difference counts with so many turns' ends still to come before the trade: the case may be closed first. */
const COUNTS = [0.8, 0.5, 0.3];

type Data = { readonly who: EnemyId; readonly every: number };

export const tradeRule: RoomRule = {
  id: "trade",
  // How many of your turns still end before it, the one it comes at the end of counted.
  observe: (es) => {
    const { every } = roomOf(es).rule as unknown as Data;
    const n = every - ((es.enc.turn - 1) % every);
    const left: Left = { n, of: every, says: n === 1 ? "You change places as this turn ends" : `${n} turns until you change places, this one counted` };
    return { left };
  },
  value: (es) => {
    const { who, every } = roomOf(es).rule as unknown as Data;
    const his = tradedHealth(es, who);
    return his === null ? 0 : (COUNTS[(every - (es.enc.turn % every)) % every] ?? 0) * (his - es.run.hp);
  },
};
