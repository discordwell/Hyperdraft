// A game's wiki from what the game declares (the owner, 2026-12-03 and BRIEF 5.12: every game ships a wiki of its cards,
// its enemies and its exact mechanics): its pack (cards, relics, enemies, fights, the economy), its mechanic modules'
// own rules (core `Mechanic.rules`, each module's a section of the rule book), its status table (each status a
// glossary entry, mapped to the genre's word where its behaviour is that word's) and its words table (its hero, its
// word for a fight, for health, for a card that stays in play). A game's wiki module adds what only a person writes:
// the front page, its keywords beyond its statuses, its people, its glyphs and its own lines (`PackWikiData`).
//
// The first game's wiki is not built here: its rules are its bible's, its lines its own (game.ts, noir/).

import type { CanonicalId, CardId, EnemyId, Game, RelicId, StatusDef, WikiData, WikiDiffer, WikiPerson, WikiTerm } from "@yard/core";
import { andList, caseSlots, modulesOf, rulesOf, statusTableOf, wordsOf } from "@yard/core";
import { statusNote } from "@yard/protocol";
import type { GameArt } from "./art.ts";
import { foldsFrom } from "./ask.ts";
import type { WikiGame } from "./build.ts";
import type { Credits } from "../../protocol/src/credits.ts";
import { asCited, onMap } from "./cases.ts";
import type { AnyExample, ExampleStyle, ExampleWords } from "./examples.ts";
import type { Source } from "./game.ts";
import { slugOf } from "./glossary.ts";
import type { ChipPart, HitGlyph, MechChips } from "./intents.ts";
import { packManual } from "./manual.ts";
import type { OwnLines, WikiOwn } from "./own.ts";
import type { GameTerms, Question } from "./registry.ts";
import type { Rule, RuleBook } from "./rules.ts";
import { unmetRows } from "./said.ts";
import type { Letters } from "./site/letters.ts";
import type { WikiLook } from "./site/look.ts";
import type { BasedOn } from "./site/pages.ts";

/** What a game's wiki module adds to its pack's declarations: what only a person writes. Every part may be left out. */
export type PackWikiData = {
  /** The line under the title on the front page; absent, the manifest's hook. */
  readonly tagline?: string;
  /** Its keywords and terms beyond its statuses (each status is read from its table); a term of a status's id replaces it. */
  readonly terms?: readonly WikiTerm[];
  /** Its rule sections' titles, by module id (each module's rules are a section); absent, the module's id with a capital. */
  readonly sectionTitles?: Readonly<Record<string, string>>;
  /** The story's people no fight lists, first on the people page. */
  readonly people?: readonly WikiPerson[];
  /** "How this game differs": what is standard, then what is different, each with the rules that give it in full, by their ids (`MechRule.id`) or their numbers in the pack's book. */
  readonly differ?: (Omit<WikiData["differ"], "different"> & { readonly different: readonly (Omit<WikiDiffer, "rules"> & { readonly rules: readonly (string | number)[] })[] }) | undefined;
  /**
   * Its glyphs by name (the client's glyph set): the drawing, an SVG body on a 24 by 24 grid, and its name; `line` says
   * what it means on an intent. Absent, the client's drawing and name (`drawn`) stand. A glyph with no drawing is shown by its name in words (W1 r2, looker-rules F3: every
   * intent chip was an empty pill, and its glossary entry a bare id with no line).
   */
  readonly glyphs?: Readonly<Record<string, { readonly svg?: string; readonly title?: string; readonly line?: string }>>;
  /** The glyph each part of an intent draws, by the part's name (`hit`, `block`, `arrives`); absent, the part's name, and a status its id. */
  readonly partGlyphs?: Readonly<Record<string, string>>;
  /** The chips its fight screen draws for an enemy's operation of its own mechanic (intents.ts `MechChips`); absent, none. */
  readonly mechChips?: MechChips;
  /** The glyph its fight screen draws a hit with by the hit's flags (intents.ts `HitGlyph`); absent, every hit is the plain hit's. */
  readonly hitGlyph?: HitGlyph;
  /** Its executable examples. */
  readonly examples?: readonly AnyExample[];
  /** Its sentences for its modules' checks in those examples; a check it leaves unsaid is still checked. */
  readonly exampleWords?: ExampleWords;
  /** How its examples name what they show: its sentences for its module's acts, things as the screens name them (examples.ts). */
  readonly exampleStyle?: ExampleStyle;
  /**
   * `left out`: the foes first met in the last act, and its fights, have no page and are named on none, and an example
   * fought there is told with its foe called "The foe" (left-out.ts; the build fails on a page that names one). Absent,
   * the site holds them folded away until a reader asks.
   */
  readonly lastAct?: "left out";
  /**
   * The first act whose foes and fights the wiki holds back, where that is earlier than the last (Pelagic, 2026-12-22: who
   * waits in an act he has not come to is a surprise). On the site they stand folded away, each under its act, until he
   * asks; the page in the game has a foe's once a run has come as far as its act (ask.ts `foldsFrom`).
   */
  readonly foldsFrom?: number;
  /**
   * The foes no run meets any more, by their ids, which the pack keeps for the games saved with one of them in a fight: the
   * wiki is built on the game without them (the Beast, 2026-12-24), and without the fights that hold one.
   */
  readonly undealt?: readonly string[];
  /**
   * The foes that come back as others when they fall, where those are a surprise: by such a foe's id, the foes it comes
   * back as. Its own page in the game says that it does, in its trait's words, as its plate does from the start (the lead
   * of Mothlight, 2026-12-22); one that stands in no fight of its own has its page, its health and its moves, only once it
   * has stood in front of the player (ask.ts; registry.ts `MetPage`).
   */
  readonly comesBack?: ComesBack;
  /** Its own lines, deck names, symbols and tables (own.ts), over those written from its words. */
  readonly own?: Partial<Omit<WikiOwn, "lines">> & { readonly lines?: Partial<OwnLines> };
  /** The rules marked as having no example, and the coverage floor: paths of the game's files, or none. */
  readonly noExample?: string;
  readonly baseline?: string;
  /**
   * What the game takes from elsewhere (packages/protocol credits.ts; asks T2-credit-wiki, T1-credits; B5.26-licence),
   * credited on the wiki's credits page: the same list the game's client gives the shell, made from the game's data.
   */
  readonly credits?: Credits;
  /**
   * The line at the foot of every page, linking the credits page: the licence the wiki's text and pictures are shared
   * under (B5.26-licence; ask S1-notice-write). Shown only with `credits`.
   */
  readonly licence?: string;
  /** A sentence on the page of each thing based on a credited work, by the thing's id, linking the credits page (ask T2-credit-wiki) and, where it names one, the work's own page. */
  readonly basedOn?: Readonly<Record<string, BasedOn>>;
  /**
   * The picture table: a thing's art key as the wiki names it (`card/<id>`, `relic/<id>`, `char/<id>/idle`, a fight's
   * place), mapped to the art run's final that draws it where that final's name is another. A key it lacks is its own.
   * A person is drawn only where the table names `person/<id>` (W1 r1, looker-screen 1: every bust was empty).
   */
  readonly pictures?: Readonly<Record<string, string>>;
  /** Pictures drawn in code for keys the art run has no final of, by the key a page names: each an SVG document. */
  readonly drawings?: Readonly<Record<string, string>>;
  /**
   * Where the game draws its pictures in code: `client`, its shell client's art table (`standIn`), which draws every
   * picture its screens show. The build loads the client as its build does, draws each picture from it, reading no
   * art run's final, and takes each glyph's drawing from its glyph set under `glyphs` (bin/which-game.ts, pictures.ts
   * `drawnSvg`). `glyphs`: the client's glyph set alone, its pictures being the art run's finals, as the client's are.
   * Absent, the art run's finals fill what they can, and a glyph has the drawing `glyphs` gives it.
   */
  readonly drawn?: "client" | "glyphs";
  /**
   * The module that draws the game's cards for this wiki, by its path from the repo's root, where a player's browser draws
   * them and its client cannot do so in Node: it exports `cardPicture`, as the shell's `WikiParts` has it. Its pictures
   * stand on the cards the art run has no final of, beside its other finals (2026-12-23).
   */
  readonly cardPictures?: string;
  /** Pictures the game keeps in files of its own, by the key a page names: each a path from the repo's root. They stand before what `drawn` draws. */
  readonly files?: Readonly<Record<string, string>>;
  /**
   * How many pixels across a picture is at most on a page that lists all of a kind (`cards/index.html`), by its frame's
   * class (`cf-art`, `pic-figure`, `pic-relic`, `pic-tile`): forty paintings are not fetched whole for frames an inch wide
   * (2026-12-25). Absent, or for a frame it does not name, the picture goes as it is.
   */
  readonly listed?: Readonly<Record<string, number>>;
  /** Rules of the game's own after the site's stylesheet, for a game that has no `look`: what stands behind its pictures. */
  readonly sheet?: string;
  /** Its own colours and faces, in place of the first game's the site wears (site/look.ts); its pages then fetch no web font. */
  readonly look?: WikiLook;
  /** Its own letter files, carried beside its pages with their licences, for a game with a look and for one without (site/letters.ts). */
  readonly letters?: Letters;
};

/** `PackWikiData.comesBack`: by a foe's id, the foes it comes back as. */
export type ComesBack = Readonly<Record<string, readonly string[]>>;

/** The game a pack's wiki is built for: its manifest's title and hook, and its `Game`. */
export type PackGame = { readonly title: string; readonly hook?: string; readonly game: Game };

/** The genre's word for a status, where its behaviour is that word's line (core CANONICAL); else none, the game's own. */
function canonicalOf(d: StatusDef): CanonicalId | undefined {
  switch (d.behaviour) {
    case "hitBonus":
      return d.ticks === "never" ? "attackBonus" : undefined;
    case "takesMore":
      return "takeMore";
    case "dealsLess":
      return "dealLess";
    case "overTime":
      return d.ticks === "afterHurt" ? "damageOverTime" : undefined;
  }
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The rule book of a game's mechanic modules: each module's rules a section, numbered in turn from 1, as the game's
 * tuning plays them (core `rulesOf`: a module's `rulesAt`, so a fork arm or variant says its own rule; ask only-skating
 * T4-wiki-rules-at). A module's text that cites another game's numbered rules, where this game's words name none, is
 * told without them (cases.ts asCited).
 */
export function packBook(game: Game, titles: Readonly<Record<string, string>> = {}): RuleBook {
  const sections: { id: string; title: string; rules: number[] }[] = [];
  const rules: Rule[] = [];
  for (const m of modulesOf(game)) {
    const section = { id: m.id, title: titles[m.id] ?? cap(m.id), rules: [] as number[] };
    for (const r of rulesOf(game, m)) {
      const n = rules.length + 1;
      const text = asCited(game, r.text);
      const terms = [...text.matchAll(/\*\*([^*]+?)\*\*/g)].map((x) => x[1]!.replace(/:$/, "").trim());
      const cites = [...text.matchAll(/\brules? (\d+)/g)].map((x) => Number(x[1]));
      rules.push({ n, id: r.id, section: m.id, text, order: false, terms, cites });
      section.rules.push(n);
    }
    sections.push(section);
  }
  return { source: `the game's mechanic modules (${modulesOf(game).map((m) => m.id).join(", ")})`, sections, rules };
}

/** Each status of the game's table as a glossary entry: its name, what it does as the screen's note says it, its glyph. */
export function statusGlossary(game: Game, glyphs: Readonly<Record<string, { readonly svg?: string }>> = {}): WikiTerm[] {
  const w = wordsOf(game);
  return statusTableOf(game).map((d) => {
    const canonical = canonicalOf(d);
    return { id: slugOf(d.id), name: d.name, kind: "status" as const, short: statusNote(d, w), rules: [], ...(canonical === undefined ? {} : { canonical }), ...(glyphs[d.id]?.svg === undefined || glyphs[d.id]?.svg === "" ? {} : { glyph: d.id }) };
  });
}

/** The lines a game's pages print when its wiki states none: written from its words table, saying nothing one game alone does. */
export function ownOf(game: Game, lastAct?: "left out", from?: number): WikiOwn {
  const fight = wordsOf(game).fight;
  // On a map only the fights of the acts held back are folded (pages.ts casePage; W1 r2, looker-screen 9: the lede said each was).
  const last = Math.max(...game.content.acts.map((a) => a.act));
  const later = game.content.acts.map((a) => a.act).filter((a) => a >= foldsFrom(game, from) && !(lastAct === "left out" && a === last));
  const away = later.length === 0 ? "" : `; ${andList(later.map((a) => `Act ${a}'s`))} are folded away until you open them`;
  const folded = onMap(game) ? `${away}${last > 1 && lastAct === "left out" ? `. Act ${last}'s are not told here` : ""}` : ", each folded away until you open it";
  return {
    manual: packManual,
    lines: {
      relics: "",
      cards: "",
      rarity: () => "",
      intents: () => "",
      drawnAs: () => "",
      cases: () => `Every ${fight}: its place, enemies and reward${folded}.`,
      caseFold: (act) => `This page shows an Act ${act} ${fight}: its place, enemies and how you reach it.`,
      people: "The people of the story.",
      examples: `${cap(fight)}s played move by move, every random result stated, each showing a few rules at work.`,
    },
    deckNames: {},
    symbols: [],
    ruleTables: {},
    flagsRule: null,
  };
}

/**
 * A game's art keys, as the art run names its finals (packages/shell/src/art/names.ts): `card.<id>` is `card/<id>`,
 * `relic.<id>` is `relic/<id>`, an enemy's idle figure `char.<id>.idle` is `char/<id>/idle`, and a fight's place is the
 * picture its content names.
 */
export function packArt(game: Game, data: PackWikiData = {}): GameArt {
  const glyphs = data.glyphs ?? {};
  const parts = data.partGlyphs ?? {};
  const pic = (key: string): string => data.pictures?.[key] ?? key;
  return {
    glyphs: Object.fromEntries(Object.entries(glyphs).flatMap(([k, v]) => (v.svg === undefined || v.svg === "" ? [] : [[k, v.svg] as const]))),
    partGlyph: (p: ChipPart) => (p.part === "mech" ? p.glyph : (parts[p.part] ?? (p.part === "status" ? p.status : p.part))),
    ...(data.mechChips === undefined ? {} : { mechChips: data.mechChips }),
    ...(data.hitGlyph === undefined ? {} : { hitGlyph: data.hitGlyph }),
    glyphWords: (g) => {
      const d = glyphs[g];
      return d === undefined ? null : { name: d.title ?? g, line: d.line ?? "" };
    },
    card: (id: CardId) => pic(`card/${id}`),
    relic: (id: RelicId) => pic(`relic/${id}`),
    enemy: (id: EnemyId) => ({ art: pic(`char/${id}/idle`), figures: [], sharesWith: null, shade: null }),
    place: (caseId) => pic(game.content.cases[caseId as keyof typeof game.content.cases]?.place.plate ?? `bg/case/${caseId}`),
    // A person the picture table names (`person/<id>`), drawn as a full figure; any other is drawn only in a place.
    person: (id) => (data.pictures?.[`person/${id}`] === undefined ? null : { art: data.pictures[`person/${id}`]!, kind: "figure" }),
    paintedIn: {},
    castBust: () => null,
  };
}

type NumberedRules = { readonly rules: readonly Pick<RuleBook["rules"][number], "id" | "n">[] };

/** Rules named by their ids (`MechRule.id`) as their numbers in the pack's book; an id the book does not hold is left out. */
function numbersIn(book: NumberedRules): (cited: readonly (string | number)[]) => number[] {
  const n = new Map(book.rules.flatMap((r) => (r.id === undefined ? [] : [[r.id, r.n] as const])));
  return (cited) => cited.flatMap((r) => (typeof r === "number" ? [r] : n.has(r) ? [n.get(r)!] : []));
}

/** A game's registry terms (registry.ts, its `wiki/terms.ts`) as glossary entries, each citing its rules by their numbers in the pack's book. */
export function glossaryOf(terms: GameTerms, book: NumberedRules): WikiTerm[] {
  const numbers = numbersIn(book);
  return terms.terms.map((t) => ({
    id: t.id,
    name: t.name,
    kind: t.kind,
    short: t.short,
    ...(t.forms === undefined ? {} : { forms: t.forms }),
    rules: numbers(t.rules),
    ...(t.glyph === undefined ? {} : { glyph: t.glyph }),
    ...(t.canonical === undefined ? {} : { canonical: t.canonical }),
  }));
}

/** The questions the terms' own pages answer, by the term's id (registry.ts `GameTerms.questions`, by page). */
const questionsByTerm = (terms: GameTerms): Record<string, readonly Question[]> =>
  Object.fromEntries(Object.entries(terms.questions ?? {}).flatMap(([page, qs]) => (page.startsWith("t:") ? [[page.slice(2), qs] as const] : [])));
/** The questions every other page answers, by the page's id: a card's, a relic's, a foe's, a rule's (registry.ts `pageOf`). */
const questionsByPage = (terms: GameTerms): Record<string, readonly Question[]> => Object.fromEntries(Object.entries(terms.questions ?? {}).filter(([page]) => !page.startsWith("t:")));

/** What the glossary's entries say past their popouts: the terms' pages and the questions they answer, by term, and every other page's questions (own.ts). */
export const entriesOf = (terms: GameTerms): Pick<WikiOwn, "termPages" | "termQuestions" | "pageQuestions"> => ({ termPages: Object.fromEntries(terms.terms.map((t) => [t.id, t.page])), termQuestions: questionsByTerm(terms), pageQuestions: questionsByPage(terms) });

/** The game with only those foes a player can meet (`PackWikiData.undealt`), and the fights that hold no other. */
function metIn(game: Game, undealt: readonly string[] = []): Game {
  if (undealt.length === 0) return game;
  const { content } = game;
  const enemies = Object.fromEntries(Object.entries(content.enemies).filter(([id]) => !undealt.includes(id)));
  const cases = Object.fromEntries(Object.entries(content.cases).filter(([, c]) => !caseSlots(c).some((s) => undealt.includes(s.enemy))));
  return { ...game, content: { ...content, enemies, cases } as Game["content"] };
}

/**
 * The wiki's source for a game from its declarations, its wiki module's data and its registry's terms (`terms`): the
 * status rows, then the wiki module's terms, then the registry's; a later term of an id replaces an earlier one.
 */
export function packSource(g: PackGame, data: PackWikiData = {}, terms?: GameTerms): Source {
  const game = metIn(g.game, data.undealt);
  const book = packBook(game, data.sectionTitles);
  const own = ownOf(game, data.lastAct, data.foldsFrom);
  const registry = terms === undefined ? [] : glossaryOf(terms, book);
  const fromRegistry = new Set(registry.map((t) => t.id));
  const fromData = (data.terms ?? []).filter((t) => !fromRegistry.has(t.id));
  const given = new Set([...fromData, ...registry].map((t) => t.id));
  // A status row of the table a player of the game never meets is no entry of its glossary, as its in-game ask file
  // leaves it out (said.ts `unmetRows`, ask.ts `shellAskFile`): a classic status a table carries for readers outside core.
  const unmet = new Set(terms === undefined ? [] : unmetRows(game, terms, g.title));
  const wiki: WikiData = {
    title: g.title,
    tagline: data.tagline ?? g.hook ?? "",
    terms: [...statusGlossary(game, data.glyphs).filter((t) => !given.has(t.id) && !unmet.has(t.id)), ...fromData, ...registry],
    rules: Object.fromEntries(book.rules.map((r) => [r.n, r.text])),
    sectionTitles: {},
    people: data.people ?? [],
    differ: data.differ === undefined ? { lede: "", standard: [], different: [] } : { ...data.differ, different: data.differ.different.map((d) => ({ ...d, rules: numbersIn(book)(d.rules) })) },
  };
  return {
    game,
    wiki,
    art: packArt(game, data),
    own: { ...own, ...data.own, lines: { ...own.lines, ...data.own?.lines }, ...(terms === undefined ? {} : entriesOf(terms)) },
    examples: data.examples ?? [],
    ...(data.exampleWords === undefined ? {} : { exampleWords: data.exampleWords }),
    ...(data.exampleStyle === undefined ? {} : { exampleStyle: data.exampleStyle }),
    ...(data.lastAct === undefined ? {} : { lastAct: data.lastAct }),
    ...(data.foldsFrom === undefined ? {} : { foldsFrom: data.foldsFrom }),
    ...(data.comesBack === undefined ? {} : { comesBack: data.comesBack }),
    ...(data.look === undefined ? {} : { look: data.look }),
    ...(data.letters === undefined ? {} : { letters: data.letters }),
  };
}

/** A game's wiki as the builder takes it (build.ts `WikiGame`), from its declarations, its wiki module's data and its registry's terms. */
export function packWiki(g: PackGame, data: PackWikiData = {}, terms?: GameTerms): WikiGame {
  return {
    source: () => packSource(g, data, terms),
    rules: packBook(g.game, data.sectionTitles),
    bible: null,
    noExample: data.noExample ?? null,
    baseline: data.baseline ?? null,
    ...(data.credits === undefined ? {} : { credits: data.credits }),
    ...(data.licence === undefined ? {} : { licence: data.licence }),
    ...(data.basedOn === undefined ? {} : { basedOn: data.basedOn }),
    ...(data.listed === undefined ? {} : { listed: data.listed }),
    ...(data.sheet === undefined ? {} : { sheet: data.sheet }),
  };
}
