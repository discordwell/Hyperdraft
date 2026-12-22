// Everything the wiki reads of the game comes in here. What the content does not hold yet is made up of what it does
// hold: a foe's sheet is read off the fight that stands behind the door now.

import { FOES } from "../content/foes.ts";
import { book, tongue } from "../content/game.ts";
import { ACT_NAMES, NAMES, STOP_NAMES, TITLE } from "../content/names.ts";
import { signalWords } from "../client/say.ts";
import type { Sheet, Tale, Term } from "./shape.ts";
import { FOE_SAYS } from "./words.ts";

export { ACT_NAMES, STOP_NAMES, TITLE, book, tongue };
export const nameOf = (id: string): string => (NAMES as Readonly<Record<string, string>>)[id] ?? id;

/** The words of the fight itself, by id. The fight brings them: until it does there are none. */
export const FIGHT_TERMS: Readonly<Record<string, Term>> = {};

/** The stand-in fight's foes strike each turn, for a quarter more or less than their number (rules/stand-in.ts). */
export function sheetOf(id: string): Sheet {
  const foe = (FOES as Readonly<Record<string, { readonly blood: number; readonly hit: number }>>)[id] ?? { blood: 0, hit: 0 };
  const hits = (share: number): readonly [number, number] => [Math.round(foe.hit * 0.75 * share), Math.round(foe.hit * 1.25 * share)];
  const [hard, regular] = [hits(book.numbers.foeHits.hard), hits(book.numbers.foeHits.regular)];
  return {
    looks: null, health: { hard: foe.blood, regular: foe.blood }, picks: FOE_SAYS.picks, always: [],
    moves: [{ name: FOE_SAYS.strike, when: FOE_SAYS.each, hits: { hard, regular }, words: { hard: FOE_SAYS.hits(...hard), regular: FOE_SAYS.hits(...regular) } }],
  };
}

export function taleOf(id: string): Tale {
  return { later: {}, ...signalWords(id) };
}
/** What somebody was, in a few words; null until the story says. */
export const wasOf = (_id: string): string | null => null;
