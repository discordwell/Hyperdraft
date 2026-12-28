// A text with its numbers in it. A rule keeps each number once, in `n`, and its words print it from there:
// `{x}` 3, `{x|hand|hands}` 3 hands, `{x:word}` three, `{x:times}` three times, `{x:nth}` third. `{x:hits}` is a part of a shot: as large
// as the difficulty makes it, by `hits` among the numbers. `{x:when}` is when something comes that waits x turns.

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number): string => WORDS[n] ?? `${n}`;
const NTH = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${word(n)} times`);

/**
 * When something comes that waits so many turns: counted alike for a blow, a missile, a ship and what drifts. "In 2 turns" was read as the next turn
 * or as the one after it, by three of three (2026-12-26): it says which turn.
 */
export const inTurns = (waits: number): string => (waits <= 0 ? "as this turn ends" : waits === 1 ? "next turn" : waits === 2 ? "the turn after next" : `on the ${NTH[waits] ?? `${waits}th`} turn after this one`);

export const fill = (text: string, n: Readonly<Record<string, number>>): string =>
  text.replace(/\{(\w+)(?::(word|times|nth|hits|when)|\|([^|}]*)\|([^}]*))?\}/g, (all, key: string, how: string | undefined, one: string | undefined, more: string | undefined) => {
    const x = n[key];
    if (x === undefined) throw new Error(`no number "${key}" for "${text}": ${all}`);
    const said = how === "word" ? word(x) : how === "times" ? times(x) : how === "nth" ? (NTH[x] ?? `${x}th`) : how === "when" ? inTurns(x) : how === "hits" ? `${Math.round(x * (n["hits"] ?? 1))}` : one !== undefined ? `${x} ${x === 1 ? one : more}` : `${x}`;
    return said;
  }).replace(/(^|[.!?] )(\p{Ll})/gu, (_, before: string, c: string) => before + c.toUpperCase());
