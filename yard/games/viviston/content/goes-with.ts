// What goes with what, read off the words of the parts and of the people, and no list by hand: two that name the same thing go together, and which words are names worth building on is read off all of
// them (packages/sim/src/genre.ts, the head of a test player who knows the genre and not this game). So a new part goes with the others as soon as it says what they say.
// (The lead, 2026-12-27, after the owner: "you just need to be able to actually make it happen!" Whoever had begun a chain of hands never met the rest of it.)

import { type Face, Reading, type Theme } from "../../../packages/sim/src/genre.ts";
import type { GoesWith, Has } from "../rules/book.ts";
import type { Card, Person } from "../rules/types.ts";

/** A person's id among them, so that none is taken for a part's. */
const who = (id: string): string => `q-${id}`;
type Said = { readonly text?: string; readonly asks?: { readonly text: string } };
/** All that a rule says, without its numbers: "{x:word} hands". */
const plain = (x: unknown): string => { const { text = "", asks } = (x ?? {}) as Said; return `${text} ${asks?.text ?? ""}`.replace(/\{[^}]*\}/g, ""); };
/** She has begun something where what she has names a thing so much more often than chance would have it, and that thing is one to build on: at least so many name it. At most two at once count. */
const BEGUN = 1, MANY = 7, AT_ONCE = 2;

export function goesWith(cards: Readonly<Record<string, Card>>, people: Readonly<Record<string, Person>>): (has: Has) => GoesWith {
  const face = (id: string, words: string): Face => ({ id, words, looks: 1 });
  let read: { readonly names: ReadonlyMap<string, ReadonlySet<Theme>>; readonly by: ReadonlyMap<Theme, readonly string[]>; /** Those that do nothing without others of their kind, by what that kind is. */ readonly needs: ReadonlyMap<Theme, readonly string[]> } | undefined;
  const reading = (): NonNullable<typeof read> => {
    if (read !== undefined) return read;
    const faces = [
      ...Object.entries(cards).flatMap(([id, c]) => (c.family === "start" || c.rarity === "burden" ? [] : [face(id, [c.text, c.ways?.own.text, c.ways?.metal.text].join(" "))])),
      ...Object.entries(people).map(([id, p]) => face(who(id), `${plain(p.fight)} ${plain(p.run)}`)),
    ];
    const r = new Reading(faces), names = new Map(faces.map((f) => { const { wants, gives } = r.of(f); return [f.id, new Set([...wants, ...gives])] as const })), by = new Map<Theme, string[]>();
    for (const [id, all] of names) for (const t of all) by.set(t, [...(by.get(t) ?? []), id]);
    // "Its chain", "the whole chain", and no word that it makes one: such a part takes the thing for granted. What most of all parts that name it take for granted is there only through them.
    const needs = new Map<Theme, readonly string[]>(); for (const [t, all] of by) {
      const mine = all.filter((id) => id in cards), terms = [...t.terms].join("|"), granted = new RegExp(`\\b(its|the|whole)( whole)? (${terms})`), makes = new RegExp(`\\ban? (${terms})`), those = mine.filter((id) => { const says = (cards[id]?.text ?? "").toLowerCase(); return granted.test(says) && !makes.test(says); });
      if (those.length > 1 && those.length > mine.length / 2) needs.set(t, those);
    }
    return (read = { names, by, needs });
  };
  /** Of what these name, the things to build on that they name so much more often than chance would have it, the most so first. */
  const begunBy = (has: readonly string[]): readonly Theme[] => {
    const { names, by } = reading(), mine = has.flatMap((id) => names.get(id) ?? []), count = new Map<Theme, number>();
    for (const all of mine) for (const t of all) count.set(t, (count.get(t) ?? 0) + 1);
    return [...count].map(([t, k]) => ({ t, many: by.get(t)?.length ?? 1, k })).map(({ t, k, many }) => ({ t, many, much: t.weight * k * Math.log((k * names.size) / (mine.length * many)) })).filter((x) => x.many >= MANY && x.much >= BEGUN).sort((a, b) => b.much - a.much).map(({ t }) => t);
  };
  const known = new Map<string, GoesWith>(), first = new Map<string, Theme | null>();
  /** What one of them alone is most for. */
  const mostOf = (id: string): Theme | null => { let it = first.get(id); if (it === undefined) first.set(id, (it = begunBy([id])[0] ?? null)); return it; };
  return ({ parts, people: aboard, lately = [] }) => {
    // Of the two one is always that of the last part or person that is for something.
    const last = lately.map(({ part, person }) => part ?? who(person ?? "")).find((id) => mostOf(id) !== null), has = [...parts, ...aboard.map(who)], key = `${has.toSorted().join(" ")} | ${last ?? ""}`, had = known.get(key);
    if (had !== undefined) return had;
    const { names, by, needs } = reading(), newest = last === undefined ? null : mostOf(last), begun = [...(newest === null ? [] : [newest]), ...begunBy(has).filter((t) => t !== newest)].slice(0, AT_ONCE);
    const ids = [...new Set(begun.flatMap((t) => by.get(t) ?? []))], waits = Object.fromEntries([...needs].flatMap(([t, all]) => { /* all of them together as often as one other part, and as two more for each she has that names it */ const k = (1 + 2 * new Set(has.filter((id) => names.get(id)?.has(t) === true)).size) / all.length; return k < 1 ? all.map((id) => [id, k] as const) : []; }));
    const out: GoesWith = { parts: ids.filter((id) => id in cards), people: Object.keys(people).filter((id) => ids.includes(who(id))), waits };
    known.set(key, out);
    return out;
  };
}
