// What anybody and anything is called in what is typed and told: by the name on the page. Two of a name in one fight have a letter behind it, which stays theirs: by their place from the left
// "the second Intern" would be somebody else as soon as the first has gone.

import type { Bit, Fight, Man, Mtw, RunState } from "./game.ts";

/** Everybody in the fight, wherever they are. */
export const everybody = (f: Fight): readonly Man[] => [...f.crew, ...f.room, ...f.lift];
/** The letter of the n-th who came into this fight: A, B, ... Z, AA. */
export const letterOf = (id: number): string => { let n = id, at = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) at = String.fromCharCode(65 + ((n - 1) % 26)) + at; return at; };
/** What somebody is called at the head of a line: "Lawyer", "Intern G". */
export const nameOf = (g: Mtw, f: Fight, m: Pick<Man, "id" | "who">): string => `${g.people.PEOPLE[m.who]!.name}${everybody(f).some((x) => x.who === m.who && x.id !== m.id) ? ` ${letterOf(m.id)}` : ""}`;
/** The same in a sentence: "the Lawyer", "Doug", "Intern G". */
export const amidOf = (g: Mtw, f: Fight, m: Pick<Man, "id" | "who">): string => (everybody(f).some((x) => x.who === m.who && x.id !== m.id) ? nameOf(g, f, m) : g.people.amid(m.who));
/** All that somebody may be called by whoever types: the letter goes with the name also where it is not needed. */
export const calledOf = (g: Mtw, f: Fight, m: Pick<Man, "id" | "who">): readonly string[] => ((n) => [amidOf(g, f, m), n, `${n}+`, `${n} ${letterOf(m.id)}`, ...(g.people.PEOPLE[m.who]!.several === undefined ? [] : [`${n}s`])])(g.people.PEOPLE[m.who]!.name);

/** A card with the mark of its level. */
export const cardName = (g: Mtw, c: { readonly id: string; readonly level: number }): string => g.cardName(c.id, c.level);
/** Cards that are the same in all: whichever is played, the same is played. The first of them has the name alone, and one that only looks the same its number too. */
export type Named = { readonly name: string; readonly also: readonly string[]; /** Which of them comes first. */ readonly first: string };
export function alike<T extends { readonly uid: string }>(all: readonly T[], name: (c: T) => string, same: (c: T) => string): (uid: string) => Named {
  return (uid) => {
    const c = all.find((x) => x.uid === uid)!, first = all.find((x) => same(x) === same(c))!.uid, twice = all.some((x) => name(x) === name(c) && same(x) !== same(c)), its = name(c);
    // Without its plus it is understood where nothing else is called so.
    const bare = its.replace(/\++$/, ""), names = [its, ...(bare !== its && !all.some((x) => name(x) === bare) ? [bare] : [])];
    return { name: first === uid && !twice ? its : `${its} ${uid}`, also: [...(first === uid && !twice ? names : []), `${its} ${uid}`, uid], first };
  };
}
export const handNames = (g: Mtw, f: Fight): ((uid: string) => Named) => ((cards) => alike(cards, (c) => cardName(g, c), (c) => `${c.id} ${c.level} ${String(g.rules.costOf(f, c.uid))}`))(f.hand.map((uid) => g.rules.cardOf(f, uid)));

/** The signs over somebody's head, as words. */
const SIGNS = { hours: "hours", email: "emails", call: "calls", shrug: "shrug", "work-again": "work again", person: "people", can: "cans", step: "steps", before: "the one before", after: "the one after", health: "patience", draw: "cards tomorrow" } as const;
export const signsIn = (bits: readonly Bit[]): string => bits.map((b) => ("sign" in b ? SIGNS[b.sign] : "n" in b ? b.n : b.mark)).join(" ").replace(/ {2,}/g, " ").replace(/(?<=\S) patience /, ", patience ").replace(/^steps no$/, "no to your highest");

/** A stop of the map by its hour from the first on, and which of that hour's doors it is: 3b. */
export const stopName = (s: Pick<RunState, "chart">, id: string): string => ((x) => (x === undefined ? id : `${x.row + 1}${"abcdefgh"[x.col]}`))(s.chart.stops.find((x) => x.id === id));
