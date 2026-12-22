// The one table of counts (types.ts `Ledger`). The queue fills it as events happen; a line reads it; nothing else counts.

import type { FightCount, Ledger, TurnCount } from "../types.ts";

const noTurn = (): Record<TurnCount, number> => ({
  joined: 0, sunk: 0, sunkany: 0, lifted: 0, tricks: 0, cards: 0, drawn: 0, laid: 0, vented: 0, burned: 0, eaten: 0, dropcount: 0, mydropped: 0, struckcount: 0, inked: 0, looks: 0,
});

export function newLedger(): Ledger {
  return { turn: noTurn(), last: noTurn(), fight: { inks: 0, inkcards: 0, mysunk: 0, allsunk: 0, fries: 0, sourcessunk: 0 }, timesjoined: {}, used: {}, spent: [] };
}

/** The mark of a line that did something as its follower joined: kept a turn longer, for "do again what they did last turn". */
export const DID = "did ";
export const DID_LAST = "last ";

/** Her turn starts: this turn's counts become the last turn's. */
export function turnOver(l: Ledger): void {
  l.last = l.turn;
  l.turn = noTurn();
  const used: Record<string, number> = {};
  for (const [k, n] of Object.entries(l.used)) if (k.startsWith(DID)) used[DID_LAST + k.slice(DID.length)] = n;
  l.used = used;
}

export function countTurn(l: Ledger, k: TurnCount, n = 1): void {
  l.turn[k] += n;
}
export function countFight(l: Ledger, k: FightCount, n = 1): void {
  l.fight[k] += n;
}
