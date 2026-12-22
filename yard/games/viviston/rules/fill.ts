// A text with its numbers in it. A rule keeps each number once, in `n`, and its words print it from there:
// `{x}` 3, `{x|hand|hands}` 3 hands, `{x:word}` three, `{x:times}` three times.

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number): string => WORDS[n] ?? `${n}`;
const times = (n: number): string => (n === 1 ? "once" : n === 2 ? "twice" : `${word(n)} times`);

export const fill = (text: string, n: Readonly<Record<string, number>>): string =>
  text.replace(/\{(\w+)(?::(word|times)|\|([^|}]*)\|([^}]*))?\}/g, (all, key: string, how: string | undefined, one: string | undefined, more: string | undefined) => {
    const x = n[key];
    if (x === undefined) throw new Error(`no number "${key}" for "${text}": ${all}`);
    const said = how === "word" ? word(x) : how === "times" ? times(x) : one !== undefined ? `${x} ${x === 1 ? one : more}` : `${x}`;
    return said;
  }).replace(/(^|[.!?] )(\p{Ll})/gu, (_, before: string, c: string) => before + c.toUpperCase());
