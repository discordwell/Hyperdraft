// `wiki/ask.json` (the YARD kit's design 2.2): the whole of what a game's wiki says, as plain text, in one file beside
// its page. The in-game pages and the ask box read it; the site's ask endpoint reads the same file, and nothing else is
// ever given to the model. Pure: a game and its terms in, the file out (packages/wiki/bin/ask.ts writes it).
//
// Pages, each by an id: `t:` a term (registry.ts), `c:` a card (its cost, its kind and its words at every tier), `r:` a
// trophy, `e:` a foe, `u:` a rule (a module's rule by its `MechRule.id`; the first game's by its number). A foe the static
// wiki holds back (`foldsFrom`) is in the file's `later`, with its act: the page in the game shows it once the run has
// come that far, and nothing before that names it. A foe that is a surprise even then, the one another comes back as when
// it falls, is in the file's `met`: its page is there once it has stood in front of the player. A page's `links` name only pages of the file: the terms its words
// say, the things they name, and a term's makers, readers and rules.

import type { EnemyDef, Game, WikiData } from "@yard/core";
import { mechFoeBody, modulesOf, pluralOf, relicText, relicWord, rulesOf, wordsOf } from "@yard/core";
import type { Called } from "./behaviour.ts";
import { foeHealth, foeOrder, foeRules, healthBy, sameOnHard } from "./behaviour.ts";
import { healthSaid } from "./cases.ts";
import { termsOf } from "./game-terms.ts";
import { findHits, nameMatchers } from "./match.ts";
import type { AskFile, AskPage, AskRule, GameTerm, GameTerms, LaterPage, MetPage, OwnPage, Ref } from "./registry.ts";
import { OTHER_WORDS, compileTerms, moveNames, ownPage, pageOf, questionLine } from "./registry.ts";
import type { OwnPart } from "./own.ts";
import { placed } from "./own.ts";
import type { ComesBack, PackWikiData } from "./pack.ts";
import { cardLine, cardTiers, foeMoves, moveDoes, unmetRows, wikiVoice } from "./said.ts";

// The file's shape is the registry's (registry.ts), which a game's page reads it with.
export type { AskFile, AskKind, AskPage, AskRule, LaterPage, MetPage } from "./registry.ts";

/** The act the wiki hides until asked: the last, in a game of more than one act; none (0) in a game of one. */
export function hiddenAct(game: Game): number {
  const acts = game.content.acts.map((a) => a.act);
  return acts.length > 1 ? Math.max(...acts) : 0;
}

/**
 * The first act the wiki holds back: folded away on the static wiki until asked, and kept from the page in the game until
 * the run has come that far. The one the game names (pack.ts `PackWikiData.foldsFrom`), else its last; none (Infinity) in
 * a game of one act.
 */
export function foldsFrom(game: Game, from?: number): number {
  const last = hiddenAct(game);
  return last === 0 ? Infinity : Math.min(from ?? last, last);
}

/** The act a foe is first met in; the first for one that names none. */
export const firstMet = (def: EnemyDef): number => (def.acts.length === 0 ? 1 : Math.min(...def.acts));

/** A foe the wiki holds back: one first met in the act `from` (`foldsFrom`) or after it. */
export function spoilerFoe(game: Game, def: EnemyDef, from: number = foldsFrom(game)): boolean {
  return firstMet(def) >= from;
}

/**
 * A foe's page: its health, how it picks its next move (behaviour.ts `foeOrder`), a move a line, with Hard's of each where
 * they are others, its own rules (`foeRules`), and the game's own lines on it, each where the game says it stands (own.ts
 * `placed`). Regression (2026-12-22): the page in the game and the ask file gave the moves alone, so nothing there said
 * why the Grey Man has a card discarded, how hard a thing pushes in the cage or where a foe of Last Train stands; the
 * hosted page did.
 */
function foeText(game: Game, d: EnemyDef, health: string, own: AskOwn): string {
  const move = (m: ReturnType<typeof foeMoves>[number]): string => `${m.name}: ${moveDoes(m.name, m.text)}.${m.hard === null ? "" : ` On Hard: ${moveDoes(m.name, m.hard)}.`}`;
  const parts = own.parts?.(d.id) ?? [];
  const { first, moves, after } = placed(parts);
  const same = sameOnHard(game, d, parts);
  const lines = (parts: readonly OwnPart[]): string[] => parts.flatMap((p) => p.lines);
  const body = mechFoeBody(game, d.id);
  const sized = own.health?.(d.id, null) ?? null;
  const { regular, hard, byDay } = sized === null ? foeHealth(game, d) : { regular: sized, hard: null, byDay: false };
  return [
    `${body ?? `${health} ${regular}${hard === null ? "" : `, ${hard} on Hard`}`}.`,
    ...(body === null && byDay ? [healthBy(game, d)] : []),
    ...lines(first),
    ...(moves.length > 0 ? lines(moves) : [foeOrder(game, d, own.called), ...foeMoves(game, d).map(move)]),
    ...foeRules(game, d),
    ...lines(after),
    ...(same === null ? [] : [same]),
  ].join("\n");
}

const cap = (s: string): string => `${s.charAt(0).toUpperCase()}${s.slice(1)}`;
/** A rule's words without the Markdown bold its book marks its terms with. */
const plain = (s: string): string => s.replace(/\*\*/g, "");

/** A module's rules as pages, titled as the game says (registry.ts `ruleTitles`), else as the rule itself says (core `title`), else by the last part of each id ("course.work-order": "Work order"). */
export function moduleRules(game: Game, titles: Readonly<Record<string, string>> = {}): AskRule[] {
  const rules = modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => ({ id: r.id, title: titles[r.id] ?? r.title ?? cap((r.id.split(".").at(-1) ?? r.id).replace(/-/g, " ")), text: plain(r.text) })));
  for (const id of Object.keys(titles)) if (!rules.some((r) => r.id === id)) throw new Error(`a title is given for the rule ${id}, which the game does not have`);
  return rules;
}

/** A hash of the file's words, so a reader caching an answer knows the wiki changed (FNV-1a, 64 bits). */
export function askBuild(s: string): string {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < s.length; i++) {
    h ^= BigInt(s.charCodeAt(i));
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h.toString(16).padStart(16, "0");
}

/** What a game's wiki module says of its foes in the file (`askOwn`). */
export type AskOwn = {
  /** Its own parts of a foe's page, by the foe's id (own.ts `enemyParts`: what its module's data says of it). */
  readonly parts?: (enemyId: string) => readonly OwnPart[];
  /** A foe's health where the game's module sets it (own.ts `health`). */
  readonly health?: NonNullable<PackWikiData["own"]>["health"];
  /** When the moves come that only a fight itself sets (own.ts `OwnLines.called`). */
  readonly called?: Called;
  /** The first act whose foes the file holds back (`foldsFrom`), and whether the last act's are in no part of it. */
  readonly foldsFrom?: number;
  readonly lastAct?: "left out";
  /** The foes that come back as others when they fall, whose pages wait until they have stood (pack.ts `PackWikiData.comesBack`). */
  readonly comesBack?: ComesBack;
};

/** What the file takes of a game's wiki module. */
export const askOwn = (data: PackWikiData): AskOwn => ({
  ...(data.own?.enemyParts === undefined ? {} : { parts: data.own.enemyParts }),
  ...(data.own?.health === undefined ? {} : { health: data.own.health }),
  ...(data.own?.lines?.called === undefined ? {} : { called: data.own.lines.called }),
  ...(data.foldsFrom === undefined ? {} : { foldsFrom: data.foldsFrom }),
  ...(data.lastAct === undefined ? {} : { lastAct: data.lastAct }),
  ...(data.comesBack === undefined ? {} : { comesBack: data.comesBack }),
});

/** The file from a game, its whole registry (`termsOf` already applied), its rules and what it says of its own foes. */
export function askFile(input: { readonly game: Game; readonly id: string; readonly title: string; readonly terms: GameTerms; readonly rules: readonly AskRule[]; readonly own?: AskOwn }): AskFile {
  const { game, title, own = {} } = input;
  const c = game.content;
  const tc = wikiVoice(game);
  const from = foldsFrom(game, own.foldsFrom);
  const foes = Object.values(c.enemies).filter((d) => !spoilerFoe(game, d, from));
  const held = Object.values(c.enemies).filter((d) => spoilerFoe(game, d, from) && !(own.lastAct === "left out" && spoilerFoe(game, d)));
  // The foes met only as another falls: what one comes back as, but a foe some fight opens with.
  const back = own.comesBack ?? {};
  const opens = new Set<string>(Object.values(c.cases).flatMap((k) => k.enemies.map((e) => e.enemy)));
  const shapes = new Set(Object.values(back).flat().filter((id) => !opens.has(id)));
  // The game's own pages that tell of an act held back wait for it as its foes do.
  const waits = (p: OwnPage): boolean => (p.act ?? 1) >= from;
  const [open, toCome] = [(input.terms.pages ?? []).filter((p) => !waits(p)), (input.terms.pages ?? []).filter(waits)];
  const metIn = new Map([...held.map((d) => [pageOf({ kind: "foe", id: d.id }), firstMet(d)] as const), ...toCome.map((p) => [ownPage(p), p.act!] as const)]);
  const health = cap(healthSaid(game));
  type Draft = Omit<AskPage, "links" | "makes" | "reads"> & { readonly extra: readonly string[]; readonly refs?: { readonly makes: readonly Ref[]; readonly reads: readonly Ref[] } };
  const foeDraft = (d: EnemyDef): Draft => ({ id: pageOf({ kind: "foe", id: d.id }), kind: "foe", title: d.name, text: foeText(game, d, health, own), extra: [] });
  const ruleDraft = (r: Pick<OwnPage, "id" | "title" | "text" | "event" | "act" | "gets">): Draft => ({ id: ownPage(r), kind: "rule", title: r.title, text: r.text, extra: [], ...(r.event === true ? { act: r.act ?? 1 } : {}), ...(r.gets === undefined ? {} : { gets: r.gets }) });
  const drafts: Draft[] = [
    ...input.terms.terms.map((t: GameTerm): Draft => ({ id: `t:${t.id}`, kind: "term", title: t.name, short: t.short, text: t.page.join("\n"), extra: t.rules.map((r) => `u:${r}`), refs: { makes: t.makes, reads: t.reads } })),
    ...Object.values(c.cards).map((d): Draft => ({ id: pageOf({ kind: "card", id: d.id }), kind: "card", title: d.name, text: cardTiers(game, d).map(cardLine).join("\n"), extra: [] })),
    ...Object.values(c.relics).map((d): Draft => ({ id: pageOf({ kind: "trophy", id: d.id }), kind: "trophy", title: d.name, text: relicText(tc, d), extra: [] })),
    ...foes.filter((d) => !shapes.has(d.id)).map(foeDraft),
    ...[...input.rules, ...open].map(ruleDraft),
  ];
  const titles = new Map(drafts.map((d) => [d.id, d.title]));
  const has = (id: string): boolean => titles.has(id);
  const asks: Readonly<Record<string, readonly string[]>> = { ...input.terms.asks, ...Object.fromEntries((input.terms.pages ?? []).map((p) => [ownPage(p), p.asks])) };
  const questions = input.terms.questions ?? {};
  for (const page of Object.keys(asks)) if (!has(page) && !metIn.has(page)) throw new Error(`${input.id}: a player's words are given for the page ${page}, which its wiki does not hold`);
  for (const page of Object.keys(questions)) if (!has(page) && !metIn.has(page)) throw new Error(`${input.id}: questions are given for the page ${page}, which its wiki does not hold`);
  for (const page of input.terms.unsaid ?? []) if (!metIn.has(page)) throw new Error(`${input.id}: the page ${page} is to go unsaid until its act, and the file holds no such page back`);
  const terms = compileTerms(input.terms, title, [...(input.terms.names ?? []), ...moveNames(game)]);
  // A thing named as the game is (the third game's card Everybody Back In) is found by its name all the same.
  const foeNamed = (d: EnemyDef) => ({ id: pageOf({ kind: "foe", id: d.id }), matchers: nameMatchers(d.name, title) });
  const named = [
    ...Object.values(c.cards).map((d) => ({ id: pageOf({ kind: "card", id: d.id }), matchers: nameMatchers(d.name, title) })),
    ...Object.values(c.relics).map((d) => ({ id: pageOf({ kind: "trophy", id: d.id }), matchers: nameMatchers(d.name, title) })),
    ...foes.filter((d) => !shapes.has(d.id)).map(foeNamed),
  ];
  // What a page's words say: its terms and the things it names, read in one pass (match.ts), so a term's word inside a
  // name is the name's (the YARD kit, 2026-12-19: names are not terms), and a card's inside a foe's move is the move's
  // ("Duck Away" is no Duck). The terms come first: a thing named as a term is that term.
  type Item = { readonly id: string | null; readonly matchers: readonly RegExp[] };
  const itemsWith = (more: readonly Item[]): Item[] => [...terms.terms.map((t) => ({ id: `t:${t.id}`, matchers: t.matchers })), ...named, ...more, ...terms.names.map((n) => ({ id: null, matchers: n.matchers }))];
  const items = itemsWith([]);
  const said = (text: string, among: readonly Item[] = items): string[] => findHits(among, text).flatMap((h) => h.term.id ?? []);
  const ids = (refs: readonly Ref[]): string[] => [...new Set(refs.map(pageOf))].filter(has);
  const listed = (refs: readonly string[]): string => refs.map((r) => titles.get(r)!).join(", ");
  const and = (xs: readonly string[]): string => (xs.length <= 1 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
  const pageFrom = (d: Draft, among: readonly Item[] = items, linked: (id: string) => boolean = has): AskPage => {
    const makes = d.refs === undefined ? [] : ids(d.refs.makes);
    const reads = d.refs === undefined ? [] : ids(d.refs.reads);
    // A term's page says what makes it and what reads it, by name, as the page in the game lists them: the things by
    // their names, a rule as a rule (its title alone reads as a thing's name: "Makes it: Salt.").
    const things = (xs: readonly string[]) => xs.filter((x) => !x.startsWith("u:"));
    const ruled = makes.filter((x) => x.startsWith("u:")).map((x) => titles.get(x)!);
    const answers = questions[d.id] ?? [];
    const others = [...(asks[d.id] ?? []), ...(d.gets ?? [])];
    const lines = [
      ...d.text.split("\n"),
      ...answers.map(questionLine),
      ...(things(makes).length > 0 ? [`Makes it: ${listed(things(makes))}.`] : []),
      ...(ruled.length > 0 ? [`Made by the rule${ruled.length > 1 ? "s" : ""} ${and(ruled)}.`] : []),
      ...(reads.length > 0 ? [`Reads it: ${listed(reads)}.`] : []),
      ...(others.length === 0 ? [] : [`${OTHER_WORDS}${others.join(", ")}.`]),
    ].filter((x) => x !== "");
    // A line said once: a page's first line is its popout, which a game's page may say again.
    const text = lines.filter((x, i) => lines.indexOf(x) === i).join("\n");
    const links = [...new Set([...d.extra, ...makes, ...reads, ...said([d.short ?? "", d.text, ...answers.map(questionLine)].join("\n"), among)])].filter((x) => x !== d.id && linked(x));
    return { id: d.id, kind: d.kind, title: d.title, ...(d.short === undefined ? {} : { short: d.short }), text, links, ...(d.refs === undefined ? {} : { makes, reads }), ...(d.gets === undefined ? {} : { gets: d.gets }), ...(d.act === undefined ? {} : { act: d.act }), ...(answers.length === 0 ? {} : { questions: answers }) };
  };
  const pages = drafts.map((d) => pageFrom(d));
  // A page held back may name what a run that has come to its act has met: the file's pages and the foes held back with
  // it or before it.
  const all = itemsWith(held.map(foeNamed));
  const by = (act: number) => (id: string): boolean => has(id) || (metIn.get(id) ?? Infinity) <= act;
  const isShape = (page: string): boolean => shapes.has(page.slice("e:".length));
  const laterOf = (d: Draft, act: number): LaterPage => {
    const page = pageFrom(d, all, (id) => by(act)(id) && !isShape(id));
    return { ...page, act, ...(input.terms.unsaid?.includes(page.id) === true ? { unsaid: true } : {}) };
  };
  const later = [...held.filter((d) => !shapes.has(d.id)).map((d) => laterOf(foeDraft(d), firstMet(d))), ...toCome.map((p) => laterOf(ruleDraft(p), p.act!))];
  // Each foe one comes back as once it has stood, and the page of the one that does with the ways to them, once every one has.
  const told = [...foes, ...held].filter((d) => shapes.has(d.id) || back[d.id]?.some((id) => shapes.has(id)) === true);
  const met = told.map((d): MetPage => ({ ...pageFrom(foeDraft(d), all, by(firstMet(d))), met: [...new Set(shapes.has(d.id) ? [d.id] : back[d.id]!)].map((id) => pageOf({ kind: "foe", id })) }));
  const more = { ...(later.length === 0 ? {} : { later }), ...(met.length === 0 ? {} : { met }) };
  // The game's own word for a relic: the site's ask called every game's a trophy (the reading of Harrow's answers, 2026-12-22).
  const one = relicWord(wordsOf(game));
  const relic = [one, pluralOf(one)] as const;
  const body = { v: 1 as const, game: input.id, title, relic, pages, ...more };
  return { v: 1, game: input.id, title, relic, build: askBuild(JSON.stringify(body)), pages, ...more };
}

/**
 * The file of a game with a terms file: its terms over its status rows (but the rows nobody meets in it), its rules (its
 * modules', unless its terms file gives them: load-terms.ts `rules`) and what its wiki module says of its foes (`askOwn`).
 */
export function shellAskFile(game: Game, id: string, title: string, terms: GameTerms, own: AskOwn = {}, rules?: readonly AskRule[]): AskFile {
  const all = termsOf(game, terms);
  const unmet = new Set(unmetRows(game, terms, title));
  return askFile({ game, id, title, terms: { ...all, terms: all.terms.filter((t) => !unmet.has(t.id)) }, rules: rules ?? moduleRules(game, terms.ruleTitles), own });
}

/**
 * The file of a game whose wiki is its own static site (the first game's: content-noir's glossary and its numbered rules):
 * each glossary term a term page whose rules are its rule numbers, each rule in force a page `u:<n>`.
 */
export function wikiAskFile(source: { readonly game: Game; readonly wiki: WikiData }, id: string, title: string = source.wiki.title): AskFile {
  const terms: GameTerms = {
    game: id,
    terms: source.wiki.terms.map((t) => ({ id: t.id, name: t.name, kind: t.kind, ...(t.forms === undefined ? {} : { forms: t.forms }), short: t.short, page: [t.short], rules: t.rules.map(String), makes: [], reads: [], ...(t.glyph === undefined ? {} : { glyph: t.glyph }) })),
  };
  const rules = Object.entries(source.wiki.rules).map(([n, text]) => ({ id: n, title: `Rule ${n}`, text: plain(text) }));
  return askFile({ game: source.game, id, title, terms, rules });
}
