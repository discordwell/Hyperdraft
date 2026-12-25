// The Funhouse (fights.md 74): the trade itself is the room's own move (core ops/trade.ts), and it comes once, as your first
// turn ends. A case closed before that pays as it closes what the trade would have brought (docs/yard/four-dollars/staying.md),
// so nobody waits a turn for it.

import type { EnemyId, EncSim } from "@yard/core";
import { tradedHealth } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

type Data = { readonly who: EnemyId };

/** The health the man still owes you: how much more than yours his is, until you have changed places. */
const owed = (es: EncSim): number => (es.enc.turn > 1 ? 0 : Math.max(0, (tradedHealth(es, (roomOf(es).rule as unknown as Data).who) ?? 0) - es.run.hp));

export const tradeRule: RoomRule = {
  id: "trade",
  counter: owed,
  observe: (es) => (es.enc.turn > 1 ? { short: "You have changed places", sign: { off: true } } : { short: "You change places as this turn ends", leaves: es.run.hp + owed(es) }),
  carries: true,
  value: owed,
};
