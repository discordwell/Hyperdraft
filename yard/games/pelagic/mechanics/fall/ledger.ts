// The one table of counts (types.ts `Ledger`). The queue fills it as events happen; a line reads it; nothing else counts.

import type { FightCount, Ledger, TurnCount } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

export function newLedger(): Ledger {
  return unbuilt("kernel", "newLedger");
}
/** Her turn starts: this turn's counts become the last turn's. */
export function turnOver(l: Ledger): void {
  return unbuilt("kernel", `turnOver ${String(l)}`);
}
export function countTurn(l: Ledger, k: TurnCount, n = 1): void {
  return unbuilt("kernel", `countTurn ${String([l, k, n].length)}`);
}
export function countFight(l: Ledger, k: FightCount, n = 1): void {
  return unbuilt("kernel", `countFight ${String([l, k, n].length)}`);
}
