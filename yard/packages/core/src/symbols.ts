// Rules 1-3: the five symbols, the wild, and a card's 0 to 3 symbols.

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
  const rank = (s: CardSymbol): number => (s === "wild" ? SYMBOLS.length : SYMBOLS.indexOf(s));
  return [...symbols].sort((a, b) => rank(a) - rank(b));
}

/** Rule 3: a card shows 0 to 3 symbols. Junk shows none (rule 9), so it has no field at all. */
export type Symbols =
  | readonly []
  | readonly [CardSymbol]
  | readonly [CardSymbol, CardSymbol]
  | readonly [CardSymbol, CardSymbol, CardSymbol];

export type NonEmpty<T> = readonly [T, ...T[]];
