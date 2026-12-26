// Small words of a sentence, for whoever makes the page (page-of.ts) and whoever tells it (tell.ts). Nothing of the game is in here.

import { big, counted, list, s } from "../hold/say.ts";
import type { Lies, Meets, Spot, Way } from "./page.ts";

export { big, counted, list, s as count };
export const small = (x: string): string => x.charAt(0).toLowerCase() + x.slice(1);
export const dot = (x: string): string => (/[.!?]$/.test(x) ? x : `${x}.`);
/** `n`: so many turns from this one. The page has the same three (games/broadside/play/grid/board/signs.js). */
export const when = (n: number): string => (n < 1 ? "this turn" : n === 1 ? "next turn" : `in ${n} turns`);

const along = (n: number): string => (n < 0 ? `${-n} astern` : `${n} ahead`), across = (n: number): string => (n < 0 ? `${-n} port` : `${n} starboard`);
/** "3 ahead, 2 port". What is 0 is left out. */
export const placeIs = ({ ahead, starboard }: Spot): string => [...(ahead === 0 ? [] : [along(ahead)]), ...(starboard === 0 ? [] : [across(starboard)])].join(", ") || "her middle";
/** Spaces that lie together: "2 to 3 ahead, 1 port to 1 starboard". */
export function spacesAre(cells: readonly Spot[]): string {
  if (cells.length === 1) return placeIs(cells[0]!);
  const span = (all: readonly number[], says: (n: number) => string): string => {
    const [lo, hi] = [Math.min(...all), Math.max(...all)];
    return lo === hi ? says(lo) : lo < 0 && hi < 0 ? `${-hi} to ${says(lo)}` : lo >= 0 ? `${lo} to ${says(hi)}` : `${says(lo)} to ${says(hi)}`;
  };
  return `${span(cells.map((c) => c.ahead), along)}, ${span(cells.map((c) => c.starboard), across)}`;
}

const same = (a: Spot, b: Spot): boolean => a.ahead === b.ahead && a.starboard === b.starboard;
/** Where a great ship is when the turn is over. */
export const liesThen = (who: string, is: Omit<Lies, "cells">, then: Omit<Lies, "cells">): string =>
  (!same(is.at, then.at) ? `${who} comes to lie at ${placeIs(then.at)}, heading ${then.heading}` : is.heading === then.heading ? `${who} stays there as this turn ends` : `${who} swings there and is then heading ${then.heading}`);

const meetsIs = (m: Meets): string => `meets ${m.who}${m.side === undefined ? "" : ` at his ${m.side}`} ${when(m.in)}${m.damage === undefined ? "" : ` for ${m.damage}`}`;
/** Where a torpedo runs and whom it meets. */
export function wayIs({ runs, meets, his }: Way): string {
  const way = runs === undefined ? [] : [`runs to ${runs.map(placeIs).join(" > ")}`];
  if (his === undefined) return [...way, meets === undefined ? "meets nobody on that way" : meetsIs(meets)].join(", ");
  const all = his.map((w) => (w.meets === undefined ? "does not meet him within 3 turns" : meetsIs(w.meets)));
  return [...way, ...(all.every((x) => x === all[0]) ? all.slice(0, 1) : his.map((w, i) => `${w.turns === undefined ? "if he goes straight on" : `if he swings to ${w.turns}`} ${all[i]}`))].join(", ");
}
