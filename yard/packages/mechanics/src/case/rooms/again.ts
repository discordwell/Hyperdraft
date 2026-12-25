// A symbol you play a second time in one turn, in the rooms on Hard where somebody knows your tricks (act2/bought.ts).

import type { CardUid, EncSim, Sym } from "@yard/core";
import { SYMBOLS, dealHit, effectiveSymbols } from "@yard/core";

/** The symbols played on a turn. A wild is never one of them. */
export type Shown = { readonly turn: number; readonly symbols: readonly Sym[] };

export const shownNow = (es: EncSim, shown: Shown | undefined): readonly Sym[] => (shown?.turn === es.enc.turn ? shown.symbols : []);

/** A card's play is done: with a symbol on it that this turn has seen, it hits you for so much. What the turn has seen by then is what comes back. */
export function chargeForAgain(es: EncSim, shown: Shown | undefined, card: CardUid, hits: number): Shown {
  const before = shownNow(es, shown);
  const on = SYMBOLS.filter((x) => effectiveSymbols(es, card).includes(x));
  if (on.some((x) => before.includes(x))) dealHit(es, { src: "case" }, null, { unit: "player" }, hits, true);
  return { turn: es.enc.turn, symbols: SYMBOLS.filter((x) => before.includes(x) || on.includes(x)) };
}
