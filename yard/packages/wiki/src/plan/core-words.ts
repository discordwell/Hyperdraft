// The words a plan of a game on core says its numbers in.

import type { Game } from "@yard/core";
import { wordsOf } from "@yard/core";

const NUMBERS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
export const numberWord = (n: number): string => NUMBERS[n] ?? String(n);

/** A share in basis points as a person says it: "three tenths", "a third", "half". */
export function shareWords(bps: number): string {
  if (bps % 1000 === 0 && bps !== 5000 && bps < 10000) return bps === 1000 ? "a tenth" : bps === 2000 ? "a fifth" : `${numberWord(bps / 1000)} tenths`;
  const said: Readonly<Record<number, string>> = { 2500: "a quarter", 3333: "a third", 5000: "half", 6667: "two thirds", 7500: "three quarters" };
  return said[bps] ?? `${bps / 100}%`;
}

/** A game's own word for making a card better, where its core has one ("practise", "practised"). */
export const upgradeWord = (game: Game): { readonly act: string; readonly done: string } => (wordsOf(game) as { readonly upgrade?: { readonly act: string; readonly done: string } }).upgrade ?? { act: "upgrade", done: "upgraded" };
