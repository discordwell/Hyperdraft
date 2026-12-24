// What a game's own words for its wiki are said of, and is not there: a foe that was taken out, a word that is called
// something else by now. Advice, as `entryFaults` is; a page shows none of it.

import type { EntriesFrom } from "../build-entries.ts";
import type { Address, Entries, Pic } from "../entries.ts";
import { allEntries, coursesIn, signsIn } from "../entries.ts";

/** Every picture the file asks for: of a section, an act, whoever helps, a step, a plan, a mistake, a stop, an event; and each sign. */
function picsOf(e: Entries): ReadonlySet<Pic> {
  const { how, say } = e;
  const signs = coursesIn(e).flatMap(signsIn).map((s) => s.sign);
  return new Set([
    ...[...(how?.turn ?? []), ...(how?.hard ?? []), ...(how?.run ?? [])].flatMap((s) => s.shows ?? []), ...e.plans.flatMap((p) => p.begins ?? []),
    ...[...Object.values(e.sections), ...e.mistakes, ...e.stops, ...e.events, ...e.eventKinds, ...(say.helper === undefined ? [] : [say.helper])].flatMap((x) => x.pic ?? []),
    ...(say.acts ?? []).flatMap((a) => a.ground ?? []), ...e.cards.flatMap((c) => c.art ?? []), ...[...signs, ...e.signs.map((s) => s.sign), ...e.words.flatMap((w) => w.sign ?? [])].map((s) => `glyph:${s}`),
  ]);
}

/** Every address `games/<id>/wiki/entries.ts` speaks of and the wiki has no entry for, each with where it is said, and every picture the page does not have. */
export function straysOf({ own, draws }: Pick<EntriesFrom, "own" | "draws">, e: Entries): readonly string[] {
  const there = new Set<string>(allEntries(e).map((x) => x.to));
  const words = (ids: readonly string[]): Address[] => ids.map((id) => `t:${id}` as const);
  const said: Readonly<Record<string, readonly string[]>> = {
    plain: words(Object.keys(own.plain ?? {})), first: words(own.first ?? []), wordSigns: words(Object.keys(own.wordSigns ?? {})), wordGroups: words((own.wordGroups ?? []).flatMap((g) => g.words)),
    foes: Object.keys(own.foes ?? {}).map((id) => `e:${id}`), looks: Object.keys(own.looks ?? {}), asks: Object.keys(own.asks ?? {}), beside: Object.keys(own.beside ?? {}), everyday: own.everyday ?? [],
    questionsOn: Object.values(own.questionsOn ?? {}).flatMap((to) => to ?? []),
  };
  const pics = [...picsOf(e)].filter((p) => (/^[a-z]:/.test(p) ? !there.has(p) : draws?.(p) === false));
  const fights = new Set(e.fights.map((f) => f.id));
  return [
    ...pics.map((to) => `a picture is asked for that is not there: ${to}`),
    ...Object.entries(said).flatMap(([where, all]) => all.filter((to) => !there.has(to)).map((to) => `${where} speaks of ${to}, which is not there`)),
    ...Object.entries({ where: own.where, toldIn: own.toldIn }).flatMap(([where, of]) => Object.keys(of ?? {}).filter((id) => !fights.has(id)).map((id) => `${where} speaks of the fight ${id}, which is not there`)),
  ];
}
