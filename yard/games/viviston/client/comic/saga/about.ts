// Whom of this run an event was about, by their ids, and how the narrator names them. Apart from the storyteller, for the
// pages of the landing need it as well and are fetched without his lines.

import NEW from "../../../story/comic/event-lines.json" with { type: "json" };
import type { Who } from "./log.ts";
import { handOf, nameOf, says, theShip } from "./names.ts";

/** `who`, `left`, `foe`, `part`, `boss`, `flagship`: of each its id. */
export type About = Readonly<Record<string, string>>;
/** As the rules hand it over: an id, or something that has one; numbers are nobody. */
export function aboutOf(raw: unknown): About | undefined {
  if (typeof raw !== "object" || raw === null) return undefined;
  const all = Object.entries(raw).flatMap(([k, x]): [string, string][] => { const id = typeof x === "string" ? x : typeof x === "object" && x !== null && "id" in x ? String((x as { readonly id: unknown }).id) : null; return id === null ? [] : [[k, id]]; });
  return all.length === 0 ? undefined : Object.fromEntries(all);
}
/** What stands in the holes of its line. */
export const filledBy = (about: About = {}): Readonly<Record<string, string>> => Object.fromEntries(Object.entries(about).flatMap(([k, id]): [string, string][] => (k === "who" ? [["who", nameOf(`p:${id}`)], ...Object.entries(says(`p:${id}` as Who))] : k === "left" ? [["left", nameOf(`p:${id}`)]] : k === "part" ? [["part", handOf(`c:${id}`)], ["hand", handOf(`c:${id}`)]] : ["foe", "boss", "flagship"].includes(k) ? [[k, theShip(id)]] : [])));

type Lands = { readonly signal: string; readonly choice: string | null; readonly about?: unknown; readonly gives?: unknown };
type Line = { readonly slot: string; readonly key: string; readonly say: readonly string[] };
const lightsOf = (gives: unknown): number => (Array.isArray(gives) ? gives.flat(2) : []).reduce((n: number, u: { readonly v?: unknown; readonly n?: unknown }) => n + (u?.v === "lights" ? Number(u.n) : 0), 0);
/** What had been promised for the day she lands, in words: two of it at the most, what lit most of the city first. `form`: which of its lines. */
export function landsSay(comes: readonly Lands[], form: number): readonly string[] {
  return comes.toSorted((a, b) => lightsOf(b.gives) - lightsOf(a.gives)).flatMap((x) => {
    const all = (NEW as readonly Line[]).filter((l) => l.slot === "lands" && l.key === `${x.signal}.${x.choice}`), fill = filledBy(aboutOf(x.about)), said = all.map((l) => l.say[0]!.replace(/\{(\w+)\}/g, (hole, k: string) => { const low = k.charAt(0).toLowerCase() + k.slice(1), v = fill[low]; return v === undefined ? hole : k === low ? v : v.charAt(0).toUpperCase() + v.slice(1); })).filter((t) => !t.includes("{"));
    return said.length === 0 ? [] : [said[form % said.length]!];
  }).slice(0, 2);
}
