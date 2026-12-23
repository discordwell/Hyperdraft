// The one table of counts (types.ts `Ledger`). The queue fills it as events happen; a line reads it; nothing else counts.

import type { FightCount, Ledger, TurnCount } from "../types.ts";

const noTurn = (): Record<TurnCount, number> => ({
  joined: 0, sunk: 0, sunkany: 0, lifted: 0, tricks: 0, cards: 0, drawn: 0, laid: 0, vented: 0, burned: 0, eaten: 0, dropcount: 0, fell: 0, mydropped: 0, struckcount: 0, inked: 0, looks: 0, bled: 0, hunterbled: 0,
});

export function newLedger(): Ledger {
  return { turn: noTurn(), last: noTurn(), fight: { inks: 0, inkcards: 0, mysunk: 0, allsunk: 0, joins: 0, sourcessunk: 0 }, timesjoined: {}, used: {}, spent: [] };
}

/** The mark of a line that did something as its follower joined, for "do again what they did last turn". */
export const DID = "did ";
/** The mark of a card whose follower sank, by its uid, with how big it was, for "the biggest follower to sink last round". */
export const SANK = "sank ";
/** The flag that counts those that rose in this fight. It stands only where a measure has set the bot's liking for it (tuning `likes.rise`). */
export const ROSE = "rose";
/** Marks kept a turn longer than the rest of the turn's, and what then stands before them. */
const KEPT: readonly string[] = [DID, SANK];
export const LAST = "last ";

/** Her turn starts: this turn's counts become the last turn's. */
export function turnOver(l: Ledger): void {
  l.last = l.turn;
  l.turn = noTurn();
  const used: Record<string, number> = {};
  for (const [k, n] of Object.entries(l.used)) if (KEPT.some((mark) => k.startsWith(mark))) used[LAST + k] = n;
  l.used = used;
}

export function countTurn(l: Ledger, k: TurnCount, n = 1): void {
  // A fight saved before a count was kept has none of it.
  l.turn[k] = (l.turn[k] ?? 0) + n;
}
export function countFight(l: Ledger, k: FightCount, n = 1): void {
  l.fight[k] += n;
}
