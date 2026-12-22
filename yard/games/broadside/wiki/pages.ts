// The handbook's pages, made from the data the rules read: every word of the run, every stop at the roadside, every
// souvenir and every card. A new card or stop has its page the day it is written. The page beside the game and the one
// inside it (client/handbook/) draw these; `ask` (content/index.ts) hands them to the shell and to the site.

import { ARTIFACTS } from "../content/artifacts.ts";
import { CARDS } from "../content/cards.ts";
import { EVENTS } from "../content/events.ts";
import { tongue } from "../content/game.ts";
import { ACT_NAMES, ARTIFACT_NAMES, EVENT_NAMES, NAMES, ODD_NAMES, STOP_NAMES } from "../content/names.ts";
import { NUMBERS } from "../content/numbers.ts";
import { ODD } from "../content/shop.ts";
import { BAR_WORDS, BEGIN_WORDS, BUTTONS, CARD_WORDS, CHART_WORDS, EVENT_WORDS, TERM_WORDS, TITLE_WORDS, UNDO_WORDS } from "../content/words.ts";
import { ON_ANY_PATH, ROWS } from "../rules/chart.ts";
import type { Artifact, Card, Happening, Rank, StopKind, Use } from "../rules/types.ts";
import type { AskPage, CompiledTerms, GameTerm, Question } from "../../../packages/wiki/src/registry.ts";
import { compileTerms, questionLine, termsUsed } from "../../../packages/wiki/src/registry.ts";
import { PAGE_NAMES, PARTS, QUESTIONS, SAYS } from "./words.ts";

export type Shelf = "words" | "stops" | "souvenirs" | "cards";

/** A page as the handbook draws it. */
export type BookPage = AskPage & {
  readonly shelf: Shelf;
  /** The heading it stands under on its shelf. */
  readonly part: string;
  /** What it says, a line each, without its questions and its partners. */
  readonly lines: readonly string[];
  /** What it goes well with, the closest first, as page ids. */
  readonly partners: readonly string[];
  /** What else to look at, that no word of it leads to. */
  readonly see: readonly string[];
  /** Only met after a choice at some stop: nobody is shown it before they ask. */
  readonly again: boolean;
  /** What a stop is: who is there, what they say, and what each choice costs and gives. */
  readonly stop?: { readonly who: string; readonly says: string; readonly road: string; readonly choices: readonly { readonly name: string; readonly costs: string; readonly gives: string }[] };
};

const cards: Readonly<Record<string, Card>> = CARDS;
const souvenirs: Readonly<Record<string, Artifact>> = ARTIFACTS;
const events: Readonly<Record<string, Happening>> = EVENTS;
const eventNames: Readonly<Record<string, string>> = EVENT_NAMES;
const eventWords = EVENT_WORDS as Readonly<Record<string, { readonly who: string; readonly says: string; readonly choices: Readonly<Record<string, string>> }>>;
const roads = (acts: readonly number[] | undefined): string | null => (acts === undefined ? null : (ACT_NAMES[(acts[0] ?? 1) - 1] ?? null));

// ---------------------------------------------------------------------------
// The words of the run.

type Word = { readonly id: string; readonly title: string; /** How a sentence says it; none, and no sentence leads to it. */ readonly forms?: readonly string[]; readonly part: string; readonly lines: readonly string[]; readonly see?: readonly string[]; /** Only a stop met after another leads to it. */ readonly again?: boolean };

const { start, rules, gold, uncommon, rare, price, shelf, dock, unknown } = NUMBERS;
const pays = (rank: Rank): string => CHART_WORDS.pays([CHART_WORDS.gold(...gold[rank]), CHART_WORDS.cards(rules.offer), ...(rank === "fight" ? [] : [CHART_WORDS.artifact])]);
const sum = (k: Partial<typeof shelf>): number => Object.values(k).reduce((a, b) => a + b, 0);
const kindsMet = ON_ANY_PATH.flatMap(({ kinds, least, most }) => (kinds.length > 1 || kinds[0] !== "hard" ? [{ name: (most === 1 ? STOP_NAMES[kinds[0] as StopKind] : `${STOP_NAMES[kinds[0] as StopKind]}s`).toLowerCase().replace("roadsides", "roadside stops"), least, most }] : []));
const bound = Object.keys(cards).filter((id) => cards[id]?.bound === true);
const tickets = Object.keys(cards).filter((id) => cards[id]?.rarity === "curse");
const beginning = (how: string): string => `t:begin-${how.toLowerCase()}`;

/** What the handbook adds to a word the game explains itself. */
const MORE: Readonly<Partial<Record<keyof typeof TERM_WORDS, readonly string[]>>> = {
  hull: [SAYS.begin(start.hull, start.gold), SAYS.crew(rules.crew), SAYS.between(NUMBERS.mend.hard, NUMBERS.mend.regular)],
  upgrade: [SAYS.tuned(NUMBERS.upgraded.flatMap((share, i) => (share > 0 ? [[ACT_NAMES[i] as string, share] as const] : [])))],
  "hard-fight": [pays("hard"), SAYS.rarer(rare.hard), SAYS.instead(NUMBERS.noArtifact)],
  dock: [...dock.map((b) => tongue.words(b.does)), SAYS.one],
};

const WORDS: readonly Word[] = [
  { id: "coins", title: BAR_WORDS.gold.title, forms: ["coins?"], part: PARTS.run, lines: [BAR_WORDS.gold.line, SAYS.begin(start.hull, start.gold), ...(["fight", "hard", "boss"] as const).map((r) => `${STOP_NAMES[r]}: ${CHART_WORDS.gold(...gold[r])}.`)] },
  { id: "max-hull", title: PAGE_NAMES.hullMax, forms: ["max hull"], part: PARTS.run, lines: [SAYS.most, SAYS.begin(start.hull, start.gold)] },
  { id: "souvenir", title: BAR_WORDS.artifacts.title, forms: ["souvenirs?"], part: PARTS.run, lines: [SAYS.kept, SAYS.tiers.opening, SAYS.tiers.plain(price.artifact), SAYS.tiers.boss] },
  { id: "ticket", title: PARTS.builds.curse, part: PARTS.run, lines: [SAYS.tickets, SAYS.bound(bound.map((id) => tongue.name(id)))], see: tickets.map((id) => `c:${id}`) },
  { id: "throw-out", title: PAGE_NAMES.out, forms: ["throw(?:ing)? out"], part: PARTS.run, lines: [SAYS.out, SAYS.removal(price.removal, price.removalMore), SAYS.bound(bound.map((id) => tongue.name(id)))] },
  { id: "take-none", title: PAGE_NAMES.none, part: PARTS.run, lines: [`${BUTTONS.pass({ gold: rules.passGold, hull: rules.passHull })}.`] },
  { id: "difficulty", title: PAGE_NAMES.difficulty, part: PARTS.run, lines: [...[TITLE_WORDS.regular, TITLE_WORDS.hard].map((t) => `${t.title}: ${t.line}`), SAYS.softer(NUMBERS.foeHits.regular)] },
  { id: "undo", title: UNDO_WORDS.can.title, part: PARTS.run, lines: [UNDO_WORDS.can.line, SAYS.undo] },
  { id: "map", title: BAR_WORDS.chart.title, part: PARTS.stops, lines: [BAR_WORDS.chart.line, SAYS.roads(ACT_NAMES), SAYS.rows(ROWS), SAYS.meets(kindsMet)] },
  { id: "fight", title: STOP_NAMES.fight, part: PARTS.stops, lines: [CHART_WORDS.kinds.fight, pays("fight"), SAYS.rarity(uncommon.fight, rare.start, rare.climb), SAYS.fresh, SAYS.crew(rules.crew)], see: ["t:take-none"] },
  { id: "gas-station", title: STOP_NAMES.shop, forms: ["gas stations?"], part: PARTS.stops, lines: [CHART_WORDS.kinds.shop, SAYS.shelf(sum(shelf) - shelf.artifacts - shelf.odd, shelf.artifacts, shelf.odd), SAYS.prices(price.card.common, price.card.uncommon, price.card.rare, price.artifact, price.vary), SAYS.removal(price.removal, price.removalMore), ...Object.entries(ODD).map(([id, o]) => SAYS.odd(ODD_NAMES[id as keyof typeof ODD], tongue.words(o.does), o.price))] },
  { id: "gift-shop", title: STOP_NAMES.find, forms: ["gift shops?"], part: PARTS.stops, lines: [CHART_WORDS.kinds.find, SAYS.instead(NUMBERS.noArtifact)] },
  { id: "roadside", title: STOP_NAMES.unknown, forms: ["roadside"], part: PARTS.stops, lines: [CHART_WORDS.kinds.unknown, SAYS.choices, SAYS.odds((["event", "fight", "shop", "find"] as const).map((k) => [SAYS.oddsOf[k], unknown[k]])), SAYS.promised] },
  { id: "boss", title: STOP_NAMES.boss, part: PARTS.stops, lines: [CHART_WORDS.kinds.boss, CHART_WORDS.pays([CHART_WORDS.gold(...gold.boss)]), SAYS.end(rules.offer), SAYS.last(ACT_NAMES.at(-1) as string)] },
];

/** The stops where a beginning is a price or a gain, but for those only met after another. */
const causes = (how: string): string[] => Object.keys(events).filter((id) => events[id]?.after === undefined && events[id]?.choices.some((c) => [...c.price, ...c.gain].some((u) => u.v === "next" && u["how"] === how))).map((id) => `u:stop.${id}`);
const BEGINS: readonly Word[] = Object.entries(BEGIN_WORDS).map(([how, w]) => ({ id: beginning(how).slice(2), title: w.title, part: PARTS.begins, lines: [`${w.line}.`], see: causes(how), again: causes(how).length === 0 }));

/** The game's own terms, and the handbook's words beside them: what a sentence in the handbook can lead to. */
const term = (id: string, name: string, forms: readonly string[], short: string): GameTerm => ({ id, name, kind: "keyword", forms, short, page: [short], rules: [], makes: [], reads: [] });
export const bookTerms: CompiledTerms = compileTerms({
  game: "broadside",
  names: [...Object.values(NAMES), ...Object.values(EVENT_NAMES)],
  terms: [...Object.entries(TERM_WORDS).map(([id, t]) => term(id, t.name, t.forms, t.short)), ...WORDS.flatMap((w) => (w.forms === undefined ? [] : [term(w.id, w.title, w.forms, w.lines[0] ?? "")]))],
});

// ---------------------------------------------------------------------------
// What goes well with what.

/** When more than so many make or want a thing, naming a few of them says nothing. */
const COMMON = 12;
const usesOf = (id: string): readonly Use[] => {
  if (id in cards) return tongue.face(id, 0).does;
  const a = souvenirs[id];
  return [...(a?.always ?? []), ...(a?.when ?? []).flatMap((h) => h.does), ...(a?.dock ?? []).flatMap((b) => b.does)];
};
const TAGS = Object.keys(NAMES).map((id) => ({ id, makes: tongue.makes(usesOf(id)), reads: tongue.reads(usesOf(id)) }));
const ref = (id: string): string => (id in cards ? `c:${id}` : `r:${id}`);

/** The cards and souvenirs that make what this one wants, or want what it makes: the rarer the thing they share, the closer. */
export function partnersOf(id: string, most = 6): string[] {
  const me = TAGS.find((t) => t.id === id);
  if (me === undefined) return [];
  const near = new Map<string, number>();
  const pair = (mine: "makes" | "reads", theirs: "makes" | "reads"): void => {
    for (const k of me[mine]) {
      const others = TAGS.filter((t) => t.id !== id && t[theirs].includes(k));
      const close = 1 / Math.max(others.length, TAGS.filter((t) => t[mine].includes(k)).length);
      if (others.length <= COMMON) for (const o of others) near.set(o.id, (near.get(o.id) ?? 0) + close);
    }
  };
  pair("makes", "reads");
  pair("reads", "makes");
  return [...near].sort((a, b) => b[1] - a[1]).slice(0, most).map(([o]) => ref(o));
}

// ---------------------------------------------------------------------------
// The pages.

type Draft = Pick<BookPage, "id" | "kind" | "title" | "shelf" | "part" | "lines"> & { readonly short?: string; readonly see?: readonly string[]; readonly partners?: readonly string[]; readonly again?: boolean; readonly stop?: NonNullable<BookPage["stop"]> };

const asked: Readonly<Record<string, readonly Question[]>> = QUESTIONS;
function page({ see = [], partners = [], again = false, short, ...d }: Draft): BookPage {
  const questions = asked[d.id.slice(2)] ?? [];
  const lines = [...new Set(d.lines)];
  const text = [...lines, ...questions.map(questionLine)].join("\n");
  const links = [...new Set([...see, ...partners, ...termsUsed(bookTerms, text).map((t) => `t:${t.id}`)])].filter((id) => id !== d.id);
  return { ...d, lines, see: [...new Set(see)], ...(short === undefined ? {} : { short }), text, links, partners, again, ...(questions.length > 0 ? { questions } : {}) };
}

const wordPage = (w: Word): BookPage => page({ id: `t:${w.id}`, kind: "term", title: w.title, shelf: "words", part: w.part, short: w.lines[0] ?? "", lines: w.lines, see: w.see ?? [], again: w.again ?? false });

const stopPage = (id: string): BookPage => {
  const e = events[id] as Happening, w = eventWords[id] as (typeof eventWords)[string];
  const named = e.choices.flatMap((c) => [...c.price, ...c.gain]).flatMap((u) => (u.v === "next" ? [beginning(String(u["how"]))] : typeof u["id"] === "string" && u["id"] in NAMES ? [ref(u["id"])] : []));
  const road = roads(e.acts);
  const choices = e.choices.map((c) => ({ name: w.choices[c.id] ?? c.id, costs: tongue.words(c.price), gives: tongue.words(c.gain) }));
  return page({
    id: `u:stop.${id}`, kind: "rule", title: eventNames[id] ?? id, shelf: "stops", part: road ?? PARTS.anyRoad, again: e.after !== undefined, see: [...named, "t:roadside"],
    stop: { who: w.who, says: w.says, road: SAYS.road(road), choices },
    lines: [SAYS.who(w.who, w.says), SAYS.road(road), ...choices.map((c) => SAYS.choice(c.name, c.costs, c.gives))],
  });
};

/** Where a souvenir comes from: its kind, and the stops that hand it over, but for those only met after another. */
function sourceOf(id: string): { readonly lines: readonly string[]; readonly stops: readonly string[] } {
  const tier = souvenirs[id]?.tier ?? "plain";
  const all = Object.keys(events).filter((e) => events[e]?.choices.some((c) => c.gain.some((u) => u.v === "gain" && u["id"] === id)));
  const open = all.filter((e) => events[e]?.after === undefined);
  const kind = tier === "plain" ? [SAYS.tiers.plain(price.artifact)] : tier === "event" ? (open.length === 0 ? [SAYS.tiers.event] : []) : [SAYS.tiers[tier]];
  return { lines: [...kind, ...open.map((e) => SAYS.at(eventNames[e] ?? e))], stops: open.map((e) => `u:stop.${e}`) };
}
const souvenirPage = (id: string): BookPage => {
  const from = sourceOf(id);
  return page({ id: `r:${id}`, kind: "trophy", title: tongue.name(id), shelf: "souvenirs", part: PARTS.tiers[(souvenirs[id]?.tier ?? "plain") as keyof typeof PARTS.tiers], lines: [tongue.artifactWords(id), ...from.lines], see: from.stops, partners: partnersOf(id) });
};

const cardPage = (id: string): BookPage => {
  const c = cards[id] as Card;
  const faces = [tongue.card(id, 0), ...(tongue.card(id, 0).more ? [tongue.card(id, 1)] : [])];
  const part = PARTS.builds[c.build as keyof typeof PARTS.builds];
  return page({ id: `c:${id}`, kind: "card", title: tongue.name(id), shelf: "cards", part, lines: [...faces.map((f) => `${tongue.name(id)}${f.level > 0 ? "+" : ""}: ${f.text}`), SAYS.rank(CARD_WORDS.rarity[c.rarity], c.build === "starter" || c.build === "curse" ? null : part)], partners: partnersOf(id) });
};

/** Every page of the handbook, in the order it stands on its shelf. */
export const PAGES: readonly BookPage[] = [
  ...(["hull"] as const).map((id) => termPage(id, PARTS.run)),
  ...WORDS.filter((w) => w.part === PARTS.run).map(wordPage),
  termPage("upgrade", PARTS.run),
  ...["map", "fight", "hard-fight", "boss", "dock", "gas-station", "gift-shop", "roadside"].map((id) => (id === "hard-fight" || id === "dock" ? termPage(id, PARTS.stops) : wordPage(WORDS.find((w) => w.id === id) as Word))),
  ...BEGINS.map(wordPage),
  ...(Object.keys(TERM_WORDS) as (keyof typeof TERM_WORDS)[]).filter((id) => !["hull", "upgrade", "hard-fight", "dock"].includes(id)).map((id) => termPage(id, PARTS.fight)),
  ...Object.keys(EVENTS).map(stopPage),
  ...(Object.keys(ARTIFACT_NAMES)).map(souvenirPage),
  ...Object.keys(CARDS).map(cardPage),
];
function termPage(id: keyof typeof TERM_WORDS, part: string): BookPage {
  const t = TERM_WORDS[id];
  return page({ id: `t:${id}`, kind: "term", title: t.name, shelf: "words", part, short: t.short, lines: [t.short, ...(MORE[id] ?? [])] });
}
export const pageAt: ReadonlyMap<string, BookPage> = new Map(PAGES.map((p) => [p.id, p]));

/** The pages as the shell and the site read them: no page of a stop that is only met after another. */
export const askPages: readonly AskPage[] = PAGES.filter((p) => !p.again).map(({ shelf: _shelf, part: _part, lines: _lines, partners: _partners, see: _see, again: _again, stop: _stop, ...p }) => p);

// ---------------------------------------------------------------------------
// Looking something up.

const plain = (s: string): string => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ']/g, "");

/** The pages for what was typed: those named so, then those that begin so, then those that say it. A stop met only after another answers to its name alone. */
export function lookUp(typed: string): BookPage[] {
  const words = plain(typed).split(/[^\p{L}\p{N}+]+/u).filter((w) => w !== "");
  if (words.length === 0) return [];
  const all = words.join(" ");
  const rank = (p: BookPage): number => {
    const title = plain(p.title);
    if (title === all) return 0;
    if (p.again) return 9;
    if (title.startsWith(all)) return 1;
    if (words.every((w) => title.includes(w))) return 2;
    const text = plain(`${p.text} ${p.part} ${(p.questions ?? []).flatMap((q) => q.also ?? []).join(" ")}`);
    return words.every((w) => text.includes(w)) ? 3 : 9;
  };
  return PAGES.map((p) => ({ p, r: rank(p) })).filter((x) => x.r < 9).sort((a, b) => a.r - b.r).map((x) => x.p);
}
