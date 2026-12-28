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
    ...[...(how?.turn ?? []), ...(how?.hard ?? []), ...(how?.run ?? [])].flatMap((s) => [...(s.shows ?? []), ...(s.scene === undefined ? [] : [s.scene])]), ...e.plans.flatMap((p) => p.begins ?? []),
    ...[...Object.values(e.sections), ...e.mistakes, ...e.stops, ...e.events, ...e.eventKinds, ...(say.helper === undefined ? [] : [say.helper])].flatMap((x) => x.pic ?? []),
    ...(say.acts ?? []).flatMap((a) => a.ground ?? []), ...e.cards.flatMap((c) => c.art ?? []), ...[...signs, ...e.signs.map((s) => s.sign), ...e.words.flatMap((w) => w.sign ?? [])].map((s) => `glyph:${s}`),
  ]);
}

/**
 * Every address `games/<id>/wiki/entries.ts` speaks of and the wiki has no entry for, each with where it is said, and every
 * picture the page does not have. What is said of a card that no run is offered any more may stand: its page is gone by itself.
 */
export function straysOf({ game, own, draws }: Pick<EntriesFrom, "game" | "own" | "draws">, e: Entries): readonly string[] {
  const there = new Set<string>(allEntries(e).map((x) => x.to)), gone = new Set((game.content.notOffered ?? []).map((id) => `c:${id}`));
  const words = (ids: readonly string[]): Address[] => ids.map((id) => `t:${id}` as const);
  const said: Readonly<Record<string, readonly string[]>> = {
    plain: words(Object.keys(own.plain ?? {})), called: words(Object.keys(own.called ?? {})), first: words(own.first ?? []), wordSigns: words(Object.keys(own.wordSigns ?? {})), wordGroups: words((own.wordGroups ?? []).flatMap((g) => g.words)),
    foes: Object.keys(own.foes ?? {}).map((id) => `e:${id}`), looks: Object.keys(own.looks ?? {}), asks: Object.keys(own.asks ?? {}), beside: Object.keys(own.beside ?? {}), once: Object.keys(own.once ?? {}), everyday: own.everyday ?? [],
    cardsFrom: Object.keys(own.cardsFrom ?? {}).map((id) => `c:${id}`),
    shows: [...words(Object.keys(own.shows ?? {})), ...Object.values(own.shows ?? {})],
    questionsOn: Object.values(own.questionsOn ?? {}).flatMap((to) => to ?? []),
  };
  // A game's table of pictures may also refuse a key it does not know. The wiki's frame has its own signs in every game.
  const drawn = (p: Pic): boolean => {
    if (p.startsWith("frame:")) return true;
    try {
      return own.drawn?.includes(p) === true || draws?.(p) !== false;
    } catch {
      return false;
    }
  };
  const pics = [...picsOf(e)].filter((p) => !(/^[a-z]:/.test(p) ? there.has(p) : drawn(p)));
  const fights = new Set(e.fights.map((f) => f.id)), signs = new Set([...e.signs, ...e.words].map((s) => s.sign));
  return [
    ...pics.map((to) => `a picture is asked for that is not there: ${to}`),
    ...Object.entries(said).flatMap(([where, all]) => all.filter((to) => !there.has(to) && !gone.has(to)).map((to) => `${where} speaks of ${to}, which is not there`)),
    ...Object.entries({ where: own.where, toldIn: own.toldIn }).flatMap(([where, of]) => Object.keys(of ?? {}).filter((id) => !fights.has(id)).map((id) => `${where} speaks of the fight ${id}, which is not there`)),
    ...Object.keys(own.signLooks ?? {}).filter((sign) => !signs.has(sign)).map((sign) => `signLooks speaks of the sign ${sign}, which is not there`),
  ];
}

/**
 * Every text that still says what something was called until lately (`OwnEntries.once`): a name written out by hand, where a
 * link by its id would have followed. Apart from the strays, for an old name may be a word of every day.
 */
export function stillSaid({ once = {} }: Pick<EntriesFrom["own"], "once">, e: Entries): readonly string[] {
  const now = new Map<string, string>(allEntries(e).map((x) => [x.to, x.it.name]));
  const names = new Set(now.values());
  const old = Object.entries(once).filter(([, name]) => !names.has(name!)).map(([to, name]) => ({
    to, name, at: new RegExp(`(^|[^\\p{L}])${name!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?!\\p{L})`, "u"),
  }));
  const out: string[] = [];
  const read = (x: unknown, where: string): void => {
    if (typeof x === "string") for (const o of old) if (o.at.test(x)) out.push(`${where} still says ${o.name}, which is now called ${now.get(o.to)}`);
    if (typeof x !== "object" || x === null) return;
    for (const [k, v] of Object.entries(x)) if (k !== "looks") read(v, Array.isArray(x) ? `${where} ${(v as { readonly id?: string } | null)?.id ?? k}` : where === "" ? k : `${where}.${k}`);
  };
  read(e, "");
  return out;
}
