// How the narrator names things: a ship with its article, several at once, numbers and days as people say them. Pure, for the
// words are put together where there is no page as well.

import { book, tongue } from "../../../content/game.ts";
import type { PersonId } from "../../../story/people.ts";
import { IT, PRONOUN, type Says } from "../../../story/comic/saga.ts";
import type { Who } from "./log.ts";

const ONES = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"] as const, TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"] as const;
/** A number in words, whatever it is handed: "we had -undefined drops" was said of three and a half (found by a player, 2026-12-27). */
export function spell(x: number): string {
  const n = Number.isNaN(x) ? 0 : Math.min(999, Math.max(0, Math.round(x))), rest = n % 100, hundreds = Math.floor(n / 100), small = ONES[rest] ?? `${TENS[Math.floor(rest / 10)]}${rest % 10 === 0 ? "" : `-${ONES[rest % 10]}`}`;
  return hundreds === 0 ? small : `${hundreds === 1 ? "a" : ONES[hundreds]} hundred${rest === 0 ? "" : ` and ${small}`}`;
}
const NTH: Readonly<Record<string, string>> = { one: "first", two: "second", three: "third", five: "fifth", eight: "eighth", nine: "ninth", twelve: "twelfth" };
/** "twenty-first". */
export const nth = (n: number): string => spell(n).replace(/^a /, "").replace(/[a-z]+$/, (end) => NTH[end] ?? (end.endsWith("y") ? `${end.slice(0, -1)}ieth` : `${end}th`));
export const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
/** Bosses and ships with a name of their own go without an article, or bring their own. */
const OWN: ReadonlySet<string> = new Set(["everythingInItsPlace", "appeal", "talok", "knowYourStation"]), ONE: ReadonlySet<string> = new Set(["turretA", "turretB", "turretC", "turretD", "clerk", "chain", "cable"]);
export const theShip = (kind: string): string => { const name = tongue.name(kind); /* nobody knows what his ship is called, and all that is told of it is told of him */ return kind === "talok" ? "Talok" : OWN.has(kind) ? name : /^The /.test(name) ? `the ${name.slice(4)}` : `the ${name}`; };
/** `of`: the fight it is in. A ship with a name of its own that somebody else brings along (Appeal does) is one of its kind, and not the one we broke. */
export const aShip = (kind: string, of?: string): string => { const name = tongue.name(kind), rank = book.groups[kind]?.rank, own = rank === "hard" || rank === "boss"; return (own && (of === undefined || of === kind || OWN.has(kind) || /^The /.test(name))) || ONE.has(kind) ? theShip(kind) : `${/^[AEIOU]/.test(name) ? "an" : "a"} ${name}`; };
const many = (name: string): string => (/(s|sh|ch|x)$/.test(name) ? `${name}es` : `${name}s`);
/** All that were there: "two Raiders and a Snatcher". A ship with a name of its own is one, however many hulls it has. */
export function gang(kinds: readonly string[], of?: string): string {
  const n = new Map<string, number>(); for (const k of kinds) n.set(k, ["hard", "boss"].includes(book.groups[k]?.rank ?? "") ? 1 : (n.get(k) ?? 0) + 1);
  const all = [...n].map(([k, x]) => (x === 1 ? aShip(k, of) : `${spell(x)} ${many(tongue.name(k))}`));
  return all.length <= 1 ? (all[0] ?? "") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`;
}
export const nameOf = (who: Who): string => tongue.name(who.slice(who.indexOf(":") + 1));
/** Hands whose names are no word for a thing: "our In Tow" is no English, and "our hand called In Tow" is. */
const CALLED: ReadonlySet<string> = new Set(["inTow", "deadAhead", "goodRiddance", "pileUp", "badBlood", "oneWithButtons", "ticklishBit", "armInArm", "crackTheWhip"]);
/** A hand as it stands after "our", "the" or "a". */
export const handOf = (who: Who): string => (CALLED.has(who.slice(who.indexOf(":") + 1)) ? `hand called ${nameOf(who)}` : nameOf(who));
export const says = (who: Who): Says => (who.startsWith("p:") ? (PRONOUN[who.slice(2) as PersonId] ?? IT) : IT);
/** The first ships come on the second day of nearly every run. */
const SOON = ["On the second day", "Right at the start", "One day out"] as const;
/** The day a story comes to, as people tell it: `since` days after the one before, or, as the first thing of an act, which day of the way it was. `n` turns between ways to say the same. */
export function whenOf(day: number, since: number | null, n: number): string {
  if (since === null && day === 2) return SOON[n % SOON.length]!;
  if (since === null || since < 0) return `On the ${nth(day)} day`;
  if (since === 0) return "That same day";
  if (since === 1) return n % 2 === 0 ? "The next day" : "The next morning";
  return since === 7 ? "A week later" : since === 10 || since === 11 ? "A week and a half later" : since === 14 ? "Two weeks later" : since === 21 ? "Three weeks later" : `${upper(spell(since))} days later`;
}
/** What blood was left, as one says it: drops while one can count them, and then how much of it. Some ships strike in fractions: a drop that was begun is a drop. */
export function leftOf(exact: number, max: number): string {
  const blood = Math.max(1, Math.ceil(exact)), share = blood / Math.max(1, max); if (blood <= 12) return `${blood === 1 ? "one drop" : `${spell(blood)} drops`} of blood`;
  return share < 0.22 ? "less than a quarter of our blood" : share < 0.29 ? "a quarter of our blood" : share < 0.36 ? "barely a third of our blood" : share < 0.45 ? "less than half of our blood" : share < 0.56 ? "half of our blood" : "most of our blood";
}
