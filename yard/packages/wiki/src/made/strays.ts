// What a game's own words for its wiki are said of, and is not there: a foe that was taken out, a word that is called
// something else by now. Advice, as `entryFaults` is; a page shows none of it.

import type { Address, Entries } from "../entries.ts";
import { allEntries } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";

/** Every picture that is an entry's: of a step, a plan, a mistake, a stop, an event. */
const picsOf = (e: Entries): readonly string[] => [
  ...[...(e.how?.turn ?? []), ...(e.how?.hard ?? []), ...(e.how?.run ?? [])].flatMap((s) => s.shows ?? []), ...e.plans.flatMap((p) => p.begins ?? []),
  ...[...e.mistakes, ...e.stops, ...e.events, ...e.eventKinds].flatMap((x) => x.pic ?? []),
];

/** Every address `games/<id>/wiki/entries.ts` speaks of and the wiki has no entry for, each with where it is said. */
export function straysOf(own: OwnEntries, e: Entries): readonly string[] {
  const there = new Set<string>(allEntries(e).map((x) => x.to));
  const words = (ids: readonly string[]): Address[] => ids.map((id) => `t:${id}` as const);
  const said: Readonly<Record<string, readonly string[]>> = {
    plain: words(Object.keys(own.plain ?? {})), first: words(own.first ?? []), wordSigns: words(Object.keys(own.wordSigns ?? {})), wordGroups: words((own.wordGroups ?? []).flatMap((g) => g.words)),
    foes: Object.keys(own.foes ?? {}).map((id) => `e:${id}`), looks: Object.keys(own.looks ?? {}), asks: Object.keys(own.asks ?? {}), beside: Object.keys(own.beside ?? {}),
    questionsOn: Object.values(own.questionsOn ?? {}).flatMap((to) => to ?? []),
  };
  const pics = picsOf(e).filter((p) => /^[a-z]:/.test(p) && !there.has(p));
  const fights = new Set(e.fights.map((f) => f.id));
  return [
    ...pics.map((to) => `a picture is of ${to}, which is not there`),
    ...Object.entries(said).flatMap(([where, all]) => all.filter((to) => !there.has(to)).map((to) => `${where} speaks of ${to}, which is not there`)),
    ...Object.entries({ where: own.where, toldIn: own.toldIn }).flatMap(([where, of]) => Object.keys(of ?? {}).filter((id) => !fights.has(id)).map((id) => `${where} speaks of the fight ${id}, which is not there`)),
  ];
}
