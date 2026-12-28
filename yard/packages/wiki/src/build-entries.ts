// Makes a game's `wiki/entries.json` (entries.ts `Entries`): what its rules know is read out of its pack, its registry of
// terms, its wiki module, its plan and its client's own signs; what only a person can say comes from
// `games/<id>/wiki/entries.ts` (entries-own.ts) and `games/<id>/wiki/hints.ts` (hints.ts). Node side; the page that shows
// it imports entries.ts alone.

import type { CaseDef, EnemyDef, Game } from "@yard/core";
import { moduleRules } from "./ask.ts";
import type { Address, AnyEntry, Ask, Entries, EventEntry, Marked, PageEntry, Pic, Row, SignEntry, Step } from "./entries.ts";
import { ENTRIES_V, UNDOES, coursesIn, linksOf, signsIn } from "./entries.ts";
import type { OwnEntries } from "./entries-own.ts";
import { standsIn } from "./entries-own.ts";
import type { Hints } from "./hints.ts";
import { cardsOf, groupsBy, relicsOf } from "./made/cards.ts";
import { fightsOf, foeWaits, foesOf } from "./made/foes.ts";
import { goesBy } from "./made/goes.ts";
import type { Goal, Marker, Named } from "./made/mark.ts";
import { foeGoal, markerOf, nameGoal, wordGoal } from "./made/mark.ts";
import { movedPages, ruledPages } from "./made/moved.ts";
import { seenBy } from "./made/odds.ts";
import { wordGroupsOf, wordsOf } from "./made/words.ts";
import type { Told } from "./made/told.ts";
import { toldBy } from "./made/told.ts";
import type { Reader } from "./made/turns.ts";
import type { WikiOwn } from "./own.ts";
import type { ComesBack } from "./pack.ts";
import type { RunPlan } from "./plan/plan.ts";
import type { AskRule, GameTerms, Question } from "./registry.ts";
import { moveNames } from "./registry.ts";

export type EntriesFrom = {
  readonly id: string;
  readonly title: string;
  readonly hook?: string;
  readonly game: Game;
  /** The registry over the game's status rows, those nobody meets left out. */
  readonly terms: GameTerms;
  /** The rules its terms name where they are no module's (load-terms.ts). */
  readonly rules?: readonly AskRule[];
  readonly wiki: { readonly own: WikiOwn; readonly comesBack?: ComesBack; /** What a sign is called and what it means. */ readonly signWords?: (sign: string) => { readonly name: string; readonly line: string } | null };
  readonly own: OwnEntries;
  readonly hints?: Hints;
  readonly plan?: RunPlan;
  /** The signs the game's page draws over a foe. */
  readonly read: Reader;
  /** Whether the game's page has that picture: a sign of its table (`glyph:`), or a painting by its art key. Absent: nobody can say. */
  readonly draws?: (pic: Pic) => boolean;
};

/**
 * What each renamed thing was called until lately, by its address: what the game's wiki says once for every page that
 * searches (own.ts `Was`), and what its entries add.
 */
export function onceIn({ wiki, own }: { readonly wiki: { readonly own: Pick<WikiOwn, "was"> }; readonly own: Pick<OwnEntries, "once"> }): NonNullable<OwnEntries["once"]> {
  const { cards = {}, relics = {}, terms = {} } = wiki.own.was ?? {};
  const at = (kind: "c" | "r" | "t", names: Readonly<Record<string, string>>) => Object.fromEntries(Object.entries(names).map(([id, name]) => [`${kind}:${id}`, name]));
  return { ...at("c", cards), ...at("r", relics), ...at("t", terms), ...own.once };
}

/**
 * What the game calls a foe's health, where it has a word of its own. Regression (seen on the Beast's pages, 2026-12-24):
 * "8 health" stood over a thing that breaks at 8 Fright and has no health.
 */
function healthBy(game: Game): Pick<Entries["say"], "health"> {
  const said = game.words?.healthLost ?? game.words?.health;
  return said === undefined || said === "health" ? {} : { health: said };
}

/** At most so many rows of what goes with a thing, and so many things in each. */
const ROWS = 3, IN_ROW = 5;

const NOTHING_TOLD: Told = { plans: [], mistakes: [], play: [], helps: {}, pairs: new Map(), asks: {} };

/** Everything a text can lead to, words first; and the things by the name on their face and by their address, for a line written by hand. */
function goalsOf({ game, terms, own, title }: EntriesFrom, waitsOf: (id: string) => { readonly act: number; readonly unsaid: boolean }): { readonly goals: readonly Goal[]; readonly byName: ReadonlyMap<string, Named> } {
  const c = game.content;
  const things = [
    ...Object.values(c.cards).map((d) => ({ to: `c:${d.id}` as Address, name: d.name, act: 1 })),
    ...Object.values(c.relics).map((d) => ({ to: `r:${d.id}` as Address, name: d.name, act: 1 })),
    ...Object.values(c.enemies).filter((d) => !waitsOf(d.id).unsaid).map((d) => ({ to: `e:${d.id}` as Address, name: d.name, act: waitsOf(d.id).act })),
    ...(own.events ?? []).map((v) => ({ to: `v:${v.id}` as Address, name: v.name, act: v.waits?.act ?? 1 })),
  ].filter((x) => standsIn(own, x.to));
  const foes = new Set(Object.values(c.enemies).map((d) => d.name));
  const words = terms.terms.map((t) => wordGoal(`t:${t.id}`, t.forms ?? [t.name], title));
  const isWord = new Set(terms.terms.map((t) => t.name));
  // A stop named as a word is that word; the words are read first.
  const stops = (own.stops ?? []).filter((s) => !isWord.has(s.name)).map((s) => nameGoal(`s:${s.id}`, s.name, title));
  // Words and stops go by their address alone: by their name the text finds them itself.
  const called: Named[] = [...terms.terms.map((t) => ({ to: `t:${t.id}` as Address, name: t.name, act: 1 })), ...(own.stops ?? []).map((x) => ({ to: `s:${x.id}` as Address, name: x.name, act: 1 }))];
  return {
    goals: [...words, ...things.map((x) => (x.to.startsWith("e:") ? foeGoal(x.to, x.name, title, foes, x.act) : nameGoal(x.to, x.name, title, x.act))), ...stops, ...moveNames(game).map((n) => nameGoal(null, n, title))],
    byName: new Map([...[...things].reverse().flatMap((x) => [[x.name, x], [x.to, x]] as const), ...called.map((x) => [x.to, x] as const)]),
  };
}

/**
 * The questions of the terms, each on the page it is about; a rule's stand on a page of that rule, unless the game puts
 * them elsewhere. One whose answer its page gives already, over a row of what goes with it or in one, is left out, and so
 * is one on a page that the wiki leaves out.
 */
function questionsOf({ game, terms, own, rules }: EntriesFrom, m: Marker, rowsOf: ReadonlyMap<Address, readonly Row[]>, called: (to: Address) => string, moved: ReadonlyMap<Address, Address>): { readonly asks: readonly Ask[]; readonly pages: readonly PageEntry[] } {
  const given = new Set((terms.pages ?? []).map((p) => `u:${p.id}`));
  const book: ReadonlyMap<string, AskRule> = new Map([...moduleRules(game), ...(rules ?? [])].map((r) => [`u:${r.id}`, r] as const));
  const inRows = (page: Address, a: string): boolean => {
    const rows = rowsOf.get(page) ?? [];
    const names = rows.flatMap((r) => r.with).map(called).sort((x, y) => y.length - x.length);
    return rows.some((r) => r.head === a) || (rows.length > 0 && /^(\s|,|and|or)*\.?$/.test(names.reduce((left, name) => left.replaceAll(name, ""), a)));
  };
  const asks = (Object.entries(terms.questions ?? {}) as [Address, readonly Question[]][]).flatMap(([page, qs]): Ask[] => {
    const on = own.questionsOn?.[page] ?? moved.get(page) ?? page;
    if (!standsIn(own, on)) return [];
    return qs.filter((q) => !inRows(page, q.a)).map((q) => ({ id: q.id, on, q: q.q, a: m.mark(q.a, undefined, undefined, [page]), ...(q.also === undefined ? {} : { also: q.also }) }));
  });
  const ruled = [...new Set(asks.map((a) => a.on))].filter((to) => to.startsWith("u:") && !given.has(to)).flatMap((to) => book.get(to) ?? []);
  // An event has its entry already: a page a game has of it for its rules pages is not a second one here.
  const events = new Set((own.events ?? []).map((v) => v.id));
  const pages = [
    ...(terms.pages ?? []).filter((p) => standsIn(own, `u:${p.id}`) && !events.has(p.id) && !moved.has(`u:${p.id}`)).map((p): PageEntry => ({ id: p.id, name: p.title, ...(p.pic === undefined ? {} : { pic: p.pic }), ...(p.under === undefined ? {} : { under: p.under }), ...(p.act === undefined || p.act <= 1 ? {} : { waits: { act: p.act } }), asks: p.asks, text: p.text.split("\n").map((x) => m.mark(x, `u:${p.id}`, p.act ?? 1)) })),
    ...(own.pages ?? []).map((p) => ({ ...p, text: p.text.map((x) => m.mark(x, `u:${p.id}`, p.waits?.act ?? 1)) })),
    ...ruled.map((r): PageEntry => ({ id: r.id, name: r.title, text: r.text.split("\n").map((x) => m.mark(x, `u:${r.id}`)) })),
  ];
  return { asks: [...(own.questions ?? []).map((q) => ({ ...q, a: m.mark(q.a) })), ...asks], pages };
}

/**
 * Every sign once: those the game lists itself, and every one its foes show that it does not. A sign that has a name and no
 * line of its own says what it says over a foe, where that is the same each time.
 */
function signsOf({ own, wiki }: EntriesFrom, e: Pick<Entries, "fights" | "foes" | "words">): readonly SignEntry[] {
  const says = new Map<string, Set<string>>();
  for (const s of coursesIn(e).flatMap(signsIn)) says.set(s.sign, (says.get(s.sign) ?? new Set()).add(s.say));
  const word = new Map([...e.words].reverse().flatMap((w) => (w.sign === undefined ? [] : [[w.sign, w] as const])));
  const to = (sign: string): Pick<SignEntry, "to"> => (word.get(sign) === undefined ? {} : { to: `t:${word.get(sign)!.id}` });
  const listed = (own.signs ?? []).map((s): SignEntry => ({ ...to(s.sign), ...s }));
  return [...listed, ...[...says].filter(([sign]) => !listed.some((s) => s.sign === sign)).flatMap(([sign, all]): SignEntry[] => {
    const [said, w] = [wiki.signWords?.(sign) ?? null, word.get(sign)];
    const line = [said?.line, w?.plain, all.size === 1 ? [...all][0] : undefined].find((x) => x !== undefined && x !== "");
    const name = said?.name ?? w?.name;
    return name === undefined || line === undefined ? [] : [{ sign, name, line, ...to(sign) }];
  })].map((s) => ((looks) => (looks === undefined ? s : { ...s, looks }))(own.signLooks?.[s.sign] ?? s.looks));
}

const stepsBy = (m: Marker, xs: readonly Step[]): Step[] => xs.map((s) => ({ ...s, text: m.mark(s.text, undefined, 1) }));
/** The cards, foes and relics a text names, to stand beside it where nobody chose a picture. */
const drawnIn = (text: Marked): Address[] => linksOf(text).filter((to) => /^[cer]:/.test(to));
/** How to play as the game says it, or its hints' lines until it has steps. */
function howOf({ own }: EntriesFrom, told: Told, m: Marker): Entries["how"] {
  if (own.how === undefined) return told.play.length === 0 ? null : { turn: stepsBy(m, told.play).map((s) => ((shows) => (shows.length === 0 ? s : { ...s, shows }))(drawnIn(s.text).slice(0, 3))), run: [UNDOES] };
  const { line, turn, hard, run, harder } = own.how;
  return { ...(line === undefined ? {} : { line }), turn: stepsBy(m, turn), ...(hard === undefined ? {} : { hard: stepsBy(m, hard) }), run: [...stepsBy(m, run ?? []), UNDOES], ...(harder === undefined ? {} : { harder: stepsBy(m, harder) }) };
}

/** `here`: who stands in the fight it tells of, so that a name of theirs is theirs. */
function eventBy(m: Marker, v: EventEntry, here: readonly Address[]): EventEntry {
  const to = `v:${v.id}` as Address;
  const mark = (s: string): string => m.mark(s, to, v.waits?.act ?? 1, here);
  return { ...v, ...(v.text === undefined ? {} : { text: mark(v.text) }), ...(v.ways === undefined ? {} : { ways: v.ways.map((w) => ({ ...w, ...(w.asks === undefined ? {} : { asks: mark(w.asks) }), gives: mark(w.gives) })) }) };
}

/** Rows of what goes with a thing: the ones a person gave first, no thing twice, none the wiki leaves out, and no more than a page holds. */
function rowsBy(stands: (to: Address) => boolean, ...from: readonly (readonly Row[] | undefined)[]): readonly Row[] {
  const had = new Set<Address>();
  return from.flatMap((x) => x ?? []).flatMap((r): Row[] => {
    const with_ = r.with.filter((to) => stands(to) && !had.has(to)).slice(0, IN_ROW);
    for (const to of with_) had.add(to);
    return with_.length === 0 ? [] : [{ head: r.head, with: with_ }];
  }).slice(0, ROWS);
}

export function buildEntries(given: EntriesFrom): Entries {
  const { game, terms, title, wiki } = given;
  const c = game.content;
  const unsaid = new Set([...(terms.unsaid ?? []), ...(given.own.unsaid ?? [])]), comesBack = wiki.comesBack ?? {};
  /** Who stands in the fight an event tells of, by the event's id; nobody in any other. */
  const standIn = ((all) => (v: Pick<EventEntry, "id">): readonly EnemyDef[] => (all.get(v.id)?.enemies ?? []).map((e) => c.enemies[e.enemy]!))(new Map<string, CaseDef>(Object.values(c.cases).map((f) => [f.id, f])));
  // A fight told as an event waits as the fight does: for whoever stands in it that nobody is told of yet.
  const keptBack = (v: EventEntry): EventEntry => {
    const hidden = standIn(v).map((d) => foeWaits({ game, unsaid, comesBack }, d)).find((w) => w?.unsaid === true);
    return hidden === undefined ? v : { ...v, waits: { ...v.waits, ...hidden } };
  };
  /**
   * The cards no run is offered any more, only a saved one still holds (core `Content.notOffered`): no page has them and no
   * row leads to one, as on the site (model.ts `metGame`). Regression (2026-12-25): twenty-five of them stood in two games' wikis.
   */
  const gone = Object.fromEntries((c.notOffered ?? []).filter((id) => Object.hasOwn(c.cards, id)).map((id) => [`c:${id}`, "no run is offered it"]));
  const own: OwnEntries = { ...given.own, without: { ...gone, ...given.own.without }, ...(given.own.events === undefined ? {} : { events: given.own.events.map(keptBack) }) };
  const stands = (to: Address): boolean => standsIn(own, to);
  const from: EntriesFrom = { ...given, own };
  const foeFrom = { game, own, read: from.read, parts: wiki.own.enemyParts, fightParts: wiki.own.caseParts, nextLot: wiki.own.nextLot, health: wiki.own.health, unsaid, comesBack };
  const pairs = own.goes === undefined ? goesBy(terms.terms, from.hints?.ways, own.pairsBy) : () => [];
  const waits = new Map(Object.values(c.enemies).map((d) => [d.id as string, foeWaits(foeFrom, d)] as const));
  const { goals, byName } = goalsOf(from, (id) => ({ act: waits.get(id)?.act ?? 1, unsaid: waits.get(id)?.unsaid === true }));
  const m = markerOf(goals, byName, new Set(own.everyday ?? []));
  const called = (to: Address): string => ({ ...c.relics, ...c.cards } as Readonly<Record<string, { readonly name: string }>>)[to.slice(2)]?.name ?? to;
  const told = from.hints === undefined ? NOTHING_TOLD : toldBy(from.hints, (id) => Object.hasOwn(c.relics, id), (line, to) => line.includes(called(to)), own.groupOf);
  const seen = from.plan === undefined ? new Map<Address, readonly number[]>() : seenBy(from.plan);

  const fights = fightsOf(foeFrom, m);
  const cards = cardsOf(game, own, m, wiki.own.cardType);
  const wordGroups = wordGroupsOf(from);
  const behind = new Set<Address>([...[...waits].flatMap(([id, w]) => (w === undefined ? [] : [`e:${id}` as Address])), ...(own.events ?? []).flatMap((v) => (v.waits === undefined ? [] : [`v:${v.id}` as Address]))]);
  const words = wordsOf(from, m, wordGroups, cards, (to) => behind.has(to));
  const foes = foesOf(foeFrom, fights, m).map((f) => (told.helps[f.id] === undefined ? f : { ...f, hint: told.helps[f.id]! }));
  const moved = movedPages(terms.pages ?? [], [
    ...(own.events ?? []).map((v) => ({ to: `v:${v.id}` as Address, name: v.name })),
    ...(own.stops ?? []).map((s) => ({ to: `s:${s.id}` as Address, name: s.name })),
    ...words.map((w) => ({ to: `t:${w.id}` as Address, name: w.name })),
    ...Object.values(c.cards).map((d) => ({ to: `c:${d.id}` as Address, name: d.name })),
    ...Object.values(c.relics).map((d) => ({ to: `r:${d.id}` as Address, name: d.name })),
    ...foes.filter((f) => f.waits?.unsaid !== true).map((f) => ({ to: `e:${f.id}` as Address, name: f.name })),
  ].filter((x) => stands(x.to)));
  const typedFor = (to: Address): readonly string[] => (terms.pages ?? []).filter((p) => moved.get(`u:${p.id}`) === to).flatMap((p) => p.asks);
  const { asks, pages } = questionsOf(from, m, told.pairs, called, moved);
  const thing = <T extends { readonly id: string; readonly goes?: readonly Row[] }>(kind: "c" | "r", x: T): T => {
    const to = `${kind}:${x.id}` as Address;
    const [goes, odds] = [rowsBy(stands, own.goesToo?.(to), told.pairs.get(to), x.goes, pairs(to)), seen.get(to)];
    return { ...x, ...(goes.length === 0 ? {} : { goes }), ...(odds === undefined ? {} : { seen: odds }) };
  };
  const once = onceIn(from);
  /** What every entry may have beside its own: the words a player types for it, what it looks like, what tells it from its namesake. */
  const known = <T extends { readonly id: string; readonly asks?: readonly string[]; readonly looks?: string; readonly sign?: string }>(kind: AnyEntry["kind"], x: T): T => {
    const to = `${kind}:${x.id}` as Address;
    const typed = [...new Set([...(x.asks ?? []), ...(terms.asks?.[to] ?? []), ...(told.asks[to] ?? []), ...(own.asks?.[to] ?? []), ...typedFor(to)])];
    const [looks, beside] = [[own.looks?.[to] ?? x.looks, own.signLooks?.[x.sign ?? ""], once[to]].filter((s) => s !== undefined).join(", "), own.beside?.[to]];
    return { ...x, ...(beside === undefined ? {} : { beside }), ...(typed.length === 0 ? {} : { asks: typed }), ...(looks === "" ? {} : { looks }) };
  };

  return {
    v: ENTRIES_V,
    game: { id: from.id, title, ...(from.hook === undefined ? {} : { hook: from.hook }) },
    say: { ...healthBy(game), ...own.say },
    sections: own.sections ?? {},
    how: howOf(from, told, m),
    cards: cards.map((x) => known("c", thing("c", x))),
    groups: own.groups ?? groupsBy(cards),
    decks: own.decks ?? [],
    foes: foes.map((x) => known("e", x)),
    fights,
    aims: own.aims ?? {},
    relics: relicsOf(game, own, m).map((x) => known("r", thing("r", x))),
    events: (own.events ?? []).map((v) => known("v", eventBy(m, v, standIn(v).map((d): Address => `e:${d.id}`)))),
    eventKinds: own.eventKinds ?? [],
    stops: (own.stops ?? []).map((s) => known("s", { ...s, ...(s.text === undefined ? {} : { text: s.text.map((x) => m.mark(x, s.word === undefined ? `s:${s.id}` : `t:${s.word}`, 1)) }) })),
    words: words.map((x) => known("t", x)),
    wordGroups: wordGroups.map(({ id, name }) => ({ id, name })),
    signs: signsOf(from, { fights, foes, words }),
    pages: pages.map((x) => known("u", x)),
    // A rule a game wrote a page of its own about has that page still.
    moved: Object.fromEntries([...[...ruledPages(terms.terms.filter((t) => words.some((w) => w.id === t.id)))].filter(([was]) => !pages.some((p) => `u:${p.id}` === was)), ...moved, ...Object.entries(own.moved ?? {})]),
    asks,
    plans: (told.plans.length > 0 ? told.plans : (own.plans ?? [])).map((p) => ({ ...p, text: p.text.map((x) => m.mark(x, undefined, 1)) })),
    mistakes: (told.mistakes.length > 0 ? told.mistakes : (own.mistakes ?? [])).map((x) => {
      const text = m.mark(x.text, undefined, 1);
      const told = m.mark(`${x.head} ${x.text}`, undefined, 1);
      const pic = x.pic ?? drawnIn(told)[0] ?? linksOf(told).flatMap((to) => words.find((w) => `t:${w.id}` === to)?.sign ?? []).map((sign) => `glyph:${sign}`)[0];
      return { ...x, text, ...(pic === undefined ? {} : { pic }) };
    }),
  };
}
