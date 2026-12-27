// How an event says what it is about (rules/about.ts): `{who}` in its words is the name of whoever it is in this run, and `{Who}` the same where a sentence begins with it. The wiki, which knows no run, says what kind of thing it is.

import type { About, AboutKind } from "../rules/about.ts";
import type { Signal } from "../story/signals.ts";
import { PEOPLE } from "../story/people.ts";
import { CARDS } from "./cards.ts";
import { FOE_NAMES } from "./foes.ts";

const amid = (name: string): string => name.replace(/^The /, "the ");
/** The Court's great ships are words of its law and have no article. */
const BARE: ReadonlySet<string> = new Set(["everythingInItsPlace", "appeal"]);
/** "The Flayer", "The Forty", "The Infernal Course", "Absolute". */
const ship = (id: string): string => { const name = FOE_NAMES[id] ?? id; return BARE.has(id) || name.startsWith("The ") ? name : `The ${name}`; };
const person = (id: string): string => (PEOPLE as Readonly<Record<string, { readonly name: string }>>)[id]?.name ?? id;
const NAMED: Readonly<Record<AboutKind, (what: string) => string>> = {
  who: person, left: person, foe: ship, boss: ship, ahead: ship, flagship: ship, part: (id) => CARDS[id]?.name ?? id, best: (id) => CARDS[id]?.name ?? id, boxes: String, day: String, broken: String,
};
/** What stands there in the wiki. */
const KIND: Readonly<Record<AboutKind, string>> = {
  who: "Somebody aboard", left: "Somebody", foe: "One of their ships", boss: "The great ship of the act before", ahead: "The great ship of this act", flagship: "The last ship", part: "newest hand", best: "strongest hand", boxes: "", day: "so and so", broken: "",
};
const HOLE = /\{(\w)(\w*)\}( ?)/g;
const filled = (text: string, say: (kind: AboutKind) => string | null): string =>
  text.replace(HOLE, (whole, first: string, rest: string, after: string) => {
    const small = first.toLowerCase(), name = say(`${small}${rest}` as AboutKind);
    if (name === null) return whole;
    // One that begins a sentence has its capital, and in the middle "the" has none; a number that nobody knows takes its blank along.
    return name === "" ? "" : `${first === small ? amid(name) : name.charAt(0).toUpperCase() + name.slice(1)}${after}`;
  });

/** Its two sentences for this run: the plain ones where there is nobody and nothing for it to be about. */
export function saysOf({ about: kinds = [], says, plain }: Pick<Signal, "about" | "says" | "plain">, about: About = {}): readonly string[] {
  return (plain !== undefined && kinds.some((kind) => !(kind in about)) ? plain : says).map((line) => sayOf(line, about));
}
/** One line of it. */
export const sayOf = (line: string, about: About = {}): string => filled(line, (kind) => { const id = about[kind]; return id === undefined || !(kind in NAMED) ? null : NAMED[kind](String(id)); });
/** The same for whoever looks it up. */
export const kindly = (line: string): string => filled(line, (kind) => { const name = KIND[kind]; return name === undefined ? null : name === "" ? "" : name.replace(/^(Somebody|One|The)\b/, (x) => x.toLowerCase()); }).replace(/^./, (c) => c.toUpperCase());
