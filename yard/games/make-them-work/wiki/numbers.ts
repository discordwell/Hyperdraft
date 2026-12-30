// The numbers of the run and of the cards that the wiki's sentences say, read from where the rules read them. One that is no longer
// there stops the wiki's build, and never reads "undefined" on a page.

import type { Use } from "../../../packages/run/src/index.ts";
import { book } from "../content/index.ts";
import { words } from "../content/words.ts";

const there = <T>(x: T | undefined, what: string): T => {
  if (x === undefined) throw new Error(`the wiki speaks of ${what}, and the rules have it no more (wiki/numbers.ts)`);
  return x;
};
/** A number a verb has, by its name there. */
const of = (use: Use | undefined, name: string, what: string): number => Number(there((use as Readonly<Record<string, unknown>> | undefined)?.[name], what));
/** The number of the first thing a card does, as it comes or underlined. */
export const onCard = (card: string, level: 0 | 1 = 0): number => of(words.face(card, level).does[0], "n", `the number on ${card}`);

export type Numbers = {
  readonly energy: number; /** What he draws every morning. */ readonly cards: number; /** Of so many cards after a fight he takes one. */ readonly offer: number;
  /** What patience comes back after a won fight, and so many percent of it by lying down. */
  readonly mends: number; readonly lying: number;
  readonly pays: Readonly<Record<"fight" | "hard", readonly [least: number, most: number]>>;
  readonly shop: { readonly shelf: Readonly<Record<"common" | "uncommon" | "rare", number>>; readonly card: Readonly<Record<string, number>>; /** Percent, either way. */ readonly vary: number; /** Percent of its price that one of them costs. */ readonly sale: number; readonly removal: { readonly price: number; readonly more: number } };
};
export function numbers(): Numbers {
  const { mend } = book.numbers, rules = there(book.numbers.rules, "the run's rules"), shop = there(book.shop, "the sale"), won = there(book.gold, "what a fight pays").won, removal = there(shop.removal, "crossing a line off");
  if (mend?.regular !== 1 || mend.hard !== 1) throw new Error("the wiki says that the bus between two cities gives all patience back, and it no longer does (wiki/numbers.ts)");
  const percent = (share: number): number => Math.round(100 * share), pair = ([least, most]: readonly number[]): readonly [number, number] => [there(least, "what a fight pays"), there(most, "what a fight pays")];
  return {
    energy: there(rules["energy"], "energy"), cards: there(rules["cards"], "the cards of a morning"), offer: there(rules["offer"], "the cards after a fight"), mends: there(rules["mends"], "what a won fight gives back"),
    lying: percent(of(book.rest?.find((r) => r.id === "lie")?.does[0], "share", "lying down")),
    pays: { fight: pair(won.fight), hard: pair(won.hard) },
    shop: { shelf: { common: shop.shelf.common, uncommon: shop.shelf.uncommon, rare: shop.shelf.rare }, card: shop.price.card, vary: percent(shop.price.vary), sale: percent(shop.price.sale), removal },
  };
}
