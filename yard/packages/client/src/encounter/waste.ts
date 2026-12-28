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

/**
 * Of the struck symbols, the places of those that earn the wild that comes: different symbols make it (rule 26), whether a
 * step takes them or not. The first of each kind does it where none of that kind goes on a step; `early`: the kinds the
 * turn has had on the case already.
 *
 * Regression (a stranger with a phone, 2026-12-24): four symbols no step took made the wild that closed the step, and all
 * four stood there struck out in red, as lost.
 */
export function earnsOn(on: Struck["on"], spent: readonly Shown[], early: readonly CardSymbol[]): Struck["on"] {
  const placed = spent.flatMap((c) => c.symbols.filter((_, i) => on.get(c.uid)?.has(i) !== true));
  const had = new Set<CardSymbol>(["wild", ...early, ...placed]);
  const earns = new Map<CardUid, Set<number>>();
  for (const c of spent)
    c.symbols.forEach((s, i) => {
      if (had.has(s)) return;
      had.add(s);
      earns.set(c.uid, (earns.get(c.uid) ?? new Set()).add(i));
    });
  return earns;
}

/** Of the struck places, those of real symbols: two such make a wild where something matches them, and a wild left over is none. */
export const symbolsOf = (on: Struck["on"], spent: readonly Shown[]): Struck["on"] => new Map([...on].map(([uid, at]) => [uid, new Set([...at].filter((i) => spent.find((c) => c.uid === uid)?.symbols[i] !== "wild"))]));

/** Without the places in `but`. */
export const besides = (on: Struck["on"], but: Struck["on"]): Struck["on"] => new Map([...on].map(([uid, at]) => [uid, new Set([...at].filter((i) => but.get(uid)?.has(i) !== true))]));

/** So many of one symbol, on several cards; `lost`: they go nowhere. */
export type Summed = { readonly symbol: CardSymbol; readonly n: number; readonly lost: boolean };

/**
 * What several cards give together, each symbol once with its number, and what of it is struck last. Regression (a first
 * player's evening, 2026-12-24): after a long turn a ticket for each card stood under the slot in three rows, and the edge
 * of the case file cut the third.
 */
export function summed(cards: readonly Shown[], on: Struck["on"]): readonly Summed[] {
  const all = cards.flatMap((c) => c.symbols.map((symbol, i) => ({ symbol, lost: on.get(c.uid)?.has(i) === true })));
  return [false, true].flatMap((lost) =>
    [...new Set(all.filter((s) => s.lost === lost).map((s) => s.symbol))].map((symbol) => ({ symbol, n: all.filter((s) => s.lost === lost && s.symbol === symbol).length, lost })),
  );
}
