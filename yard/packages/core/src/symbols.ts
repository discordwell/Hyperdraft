// Rules 1-3: the five symbols, the wild, and a card's 0 to 3 symbols, 4 at most.

/** Rule 1, in rule order. Every list of symbols the game shows uses this order. */
export const SYMBOLS = ["boot", "lens", "lips", "key", "book"] as const;
export type Sym = (typeof SYMBOLS)[number];

/** Rule 2: a wild counts as any one symbol and never as a sixth kind. */
export type CardSymbol = Sym | "wild";

/**
 * Rule 1: symbols as the game lists them, in rule order, with wilds last. A
 * card's symbols are data in any order (section 6 prints Case File as
 * [book, lens]); every list the player sees goes through this.
 */
export function inSymbolOrder<S extends CardSymbol>(symbols: readonly S[]): S[] {
  const out = [...symbols];
  // A stable insertion sort by rank: the order a stable sort gives, without its cost on lists this short (a spend's).
  for (let i = 1; i < out.length; i++) {
    const s = out[i]!;
    const r = RANK[s];
    let j = i - 1;
    while (j >= 0 && RANK[out[j]!] > r) {
      out[j + 1] = out[j]!;
      j--;
    }
    out[j + 1] = s;
  }
  return out;
}

/** Each symbol's place in rule 1's order, wilds last. */
const RANK: Readonly<Record<CardSymbol, number>> = { boot: 0, lens: 1, lips: 2, key: 3, book: 4, wild: 5 };

/** Rule 3: a card shows 0 to 3 symbols, and an upgrade may add one. Junk shows none (rule 9), so it has no field at all. */
export type Symbols =
  | readonly []
  | readonly [CardSymbol]
  | readonly [CardSymbol, CardSymbol]
  /** What somebody who owes you one is worth on a case (engine/favors.ts). */
  | readonly [CardSymbol, CardSymbol, CardSymbol]
  | readonly [CardSymbol, CardSymbol, CardSymbol, CardSymbol];

export type NonEmpty<T> = readonly [T, ...T[]];
