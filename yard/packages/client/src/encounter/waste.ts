// What a staged spend throws away, on the thing that shows it: a card that comes to nothing hangs loose and grey in its
// slot, and a lost symbol of a card that is good for something is struck on that card. What is lost and which card is
// waste are the engine's (core plan.ts and waste.ts); this only finds the card each lost symbol stands on.

import type { CardSymbol, CardUid, Sym, SymbolPool } from "@yard/core";

export type Shown = { readonly uid: CardUid; readonly symbols: readonly CardSymbol[] };

export type Struck = {
  /** The places of the struck symbols on each card, by card. */
  readonly on: ReadonlyMap<CardUid, ReadonlySet<number>>;
  /** What is lost and stands on no card: wilds the rules gave. */
  readonly rest: SymbolPool;
};

/** Where each lost symbol is struck: on the cards that are waste first, then on the one spent last. */
export function struckOn(lost: SymbolPool, spent: readonly Shown[], wasted: readonly CardUid[]): Struck {
  const left: CardSymbol[] = [...lost.symbols, ...Array.from({ length: lost.wilds }, () => "wild" as const)];
  const on = new Map<CardUid, Set<number>>();
  const back = [...spent].reverse();
  for (const card of [...back.filter((c) => wasted.includes(c.uid)), ...back.filter((c) => !wasted.includes(c.uid))]) {
    card.symbols.forEach((s, i) => {
      const at = left.indexOf(s);
      if (at === -1) return;
      left.splice(at, 1);
      on.set(card.uid, (on.get(card.uid) ?? new Set()).add(i));
    });
  }
  const symbols = left.filter((s): s is Sym => s !== "wild");
  return { on, rest: { symbols, wilds: left.length - symbols.length } };
}
