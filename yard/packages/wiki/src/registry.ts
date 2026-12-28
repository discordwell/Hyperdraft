// One registry of a game's rule terms (docs: the YARD kit's design 2.1): what the game's keywords, the wiki's glossary,
// the popouts, a mechanic's page, the ask box and the wiki's checks all read. A game states its terms once, in
// `yard/games/<id>/wiki/terms.ts` (`terms: GameTerms`); a status's row in the game's status table and its term are one
// thing (game-terms.ts `termsOf`: a term of a status's id replaces the row's).
//
// Browser-safe: it imports types only from @yard/core and the matcher (match.ts), which imports nothing, so a game's
// client bundles it (test/terms.test.ts walks its imports). Matching is the glossary's: a form as written, a
// capitalised form a proper name that matches only as written, plurals only where a form writes them ("waves?"), the
// game's title taken whole first.

import type { CanonicalId, Game, StatusDef } from "@yard/core";
import type { Hit, NameItem } from "./match.ts";
import { findHits, formMatchers, nameItems, slugOf } from "./match.ts";

export type TermKind = "status" | "keyword" | "symbol" | "term";

/** A thing of the game a term names: a card, a trophy (core relic), a foe (core enemy), a status or a module rule, by id. */
export type Ref = { readonly kind: "card" | "trophy" | "foe" | "status" | "rule"; readonly id: string };

export type GameTerm = {
  /** Lower case, hyphens; stable; the page's address. A status's term has its status's id (`termIdOf`). */
  readonly id: string;
  /** As the game writes it. */
  readonly name: string;
  readonly kind: TermKind;
  /** The forms it is found by (match.ts): case as written, "waves?" plurals. Absent: its name alone. */
  readonly forms?: readonly string[];
  /** The popout: one or two short sentences, with the numbers. */
  readonly short: string;
  /** The mechanic's page: exactly how it works, with its numbers, a line each. */
  readonly page: readonly string[];
  /** The rule ids (core `MechRule.id`) it rests on, the defining rule first. */
  readonly rules: readonly string[];
  /** The cards, trophies and foes that make it (give it, start it, add to it), read from the game's data (roles.ts). */
  readonly makes: readonly Ref[];
  /** The ones that read it (count it, spend it, grow by it), read from the game's data. */
  readonly reads: readonly Ref[];
  readonly glyph?: string;
  /**
   * The genre's word it maps onto (core `CANONICAL`), where its behaviour is that word's line: the glossary says
   * "Familiar as Block" beside it (W1 r1 p1, looker-first-timer F3: delve's Guard named no genre word, and the front
   * page's "Block" opened the course's block).
   */
  readonly canonical?: CanonicalId;
  /** Its meaning has to be learned, so the words on a card's face set it bold; a word that means what it says stands there as the words round it. */
  readonly learned?: true;
};

/**
 * A question a player asks, with its answer in a line of its own: what a page's lines leave to be worked out, how one
 * mechanic meets another most of all ("Does Drag stop a highball?"). A game holds each to its engine by a test that plays it.
 */
export type Question = {
  /** Lower case, hyphens; one question's in the whole game (its proof in the game's tests is found by it). */
  readonly id: string;
  /** The question as a player says it, ending in "?". */
  readonly q: string;
  /** The answer: one line, whole without the page round it. */
  readonly a: string;
  /** Other ways a player says the same question. The ask finds it by them; nothing shows them. */
  readonly also?: readonly string[];
};

/**
 * A game's terms. `names`: the names of its things (cards, trophies, foes and their moves, places; `thingNames`), which are
 * no terms: each is found first, whole and as written, and a term's word inside one is not marked ("Behind the Wall" says
 * no wall).
 */
export type GameTerms = {
  readonly game: string;
  readonly terms: readonly GameTerm[];
  readonly names?: readonly string[];
  /** The questions a page answers, by the page's id (`t:drag`), in the order the page shows them. */
  readonly questions?: Readonly<Record<string, readonly Question[]>>;
  /**
   * The words a player brings for a page before they know the game's own ("escaped", "shield", "upgrade"), by the page's
   * id (`t:cornered`, `u:cage.hand`). The ask finds the page by them, in any case; no text marks one and no page shows one.
   */
  readonly asks?: Readonly<Record<string, readonly string[]>>;
  /**
   * The foes held back until their act (by page, `e:rosa_asleep`) whom no answer names before it: people the player knows
   * as no foe, so that where they wait is what the scene does. Regression (2026-12-22): "who is Rosa Quill?" was told that
   * she waits in Act 3.
   */
  readonly unsaid?: readonly string[];
  /** What the game says of itself that is no term, thing or rule (a stop of its map, how a run ends), each a page (`ownPage`). */
  readonly pages?: readonly OwnPage[];
  /** What a rule's page is called, by the rule's id, where the id's last part ("course.fell") is no word a player reads. */
  readonly ruleTitles?: Readonly<Record<string, string>>;
  /**
   * The kinds of card its texts name ("attacks", "tools", "cards of Loud 1"), by which a piece goes with those of the player's
   * cards (speaks.ts). Absent: attacks alone.
   */
  readonly kinds?: readonly KindDef[];
  /** The terms, by their ids, that a piece can ask for and another bring (speaks.ts). Absent: every status, keyword and symbol but the ones every deck has. */
  readonly goes?: readonly string[];
  /** What its texts call a foe besides "foe" (patterns, match.ts): "When a kin sinks" waits for nothing of the player's. */
  readonly foes?: readonly string[];
};

/**
 * A kind of card as a game's texts name it: by `forms` (match.ts), and which cards are of it: all that is given holds. `types`:
 * core's; `cards`: their ids; `says`: a pattern on the card's own words. `priced`: it counts only where the words behind it say what
 * it costs ("a follower with a printed cost of 4 or more"), for a kind that nearly every card is of.
 */
export type KindDef = { readonly forms: readonly string[]; readonly types?: readonly string[]; readonly cards?: readonly string[]; readonly says?: string; readonly priced?: true };

/**
 * A page of a game's own words, found by its title and by the words a player brings for it (`asks`). Its first line is its
 * answer. `act`: the act it tells of, where the wiki holds that act back (`LaterPage`); absent, it is open from the start.
 * `event`: it tells of what can stand at a stop of the road, and is `v:<id>` where every other is `u:<id>`.
 * `pic`, `under`: its picture and the head it is listed under at the end of how to play (entries.ts `PageEntry`).
 */
export type OwnPage = { readonly id: string; readonly title: string; readonly text: string; readonly asks: readonly string[]; readonly act?: number; readonly event?: true; readonly pic?: string; readonly under?: string };
/** The page of a game's own words, by the name the wiki opens it by. */
export const ownPage = (p: Pick<OwnPage, "id" | "event">): string => `${p.event === true ? "v" : "u"}:${p.id}`;

export type CompiledTerm = GameTerm & { readonly matchers: readonly RegExp[] };
export type CompiledTerms = { readonly game: string; readonly terms: readonly CompiledTerm[]; readonly byId: ReadonlyMap<string, CompiledTerm>; readonly names: readonly NameItem[] } & Pick<GameTerms, "kinds" | "goes" | "foes">;
export type TermHit = Hit<CompiledTerm>;

/** The names of the game's cards, trophies, foes and places (core cases). */
const named = ({ content: c }: Pick<Game, "content">): string[] => [...Object.values(c.cards), ...Object.values(c.relics), ...Object.values(c.enemies), ...Object.values(c.cases)].map((d) => d.name);

/**
 * Every foe's moves' names of two words or more, each once, but a name one of the game's things has. Such a move is a
 * name, never a term's word: "Dig Under" says no dig. A move of one word may be a term itself, so it is read as a term is.
 */
export function moveNames(game: Pick<Game, "content">): string[] {
  const things = new Set(named(game));
  const moves = Object.values(game.content.enemies).flatMap((e) => e.pattern.actions.map((a) => a.name));
  return [...new Set(moves)].filter((n) => /\s/.test(n.trim()) && !things.has(n));
}

/** The names of a game a term's word may stand inside: its things' and its foes' moves' (`moveNames`). */
export const thingNames = (game: Pick<Game, "content">): string[] => [...named(game), ...moveNames(game)];

/** What makes an id: lower case letters and digits, words joined by one hyphen. */
export const TERM_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A term's id from a name or a status's id ("Leaves its block" -> "leaves-its-block"). */
export const termIdOf = (s: string): string => slugOf(s);

/**
 * The terms made ready to find. With the game's title, no form matches inside it; with the names of the game's things
 * (`names`, by default the terms' own `names`), no form matches inside one of those either. Throws on a repeated id or an
 * id that is not lower case and hyphens: a page's address must be one thing's.
 */
export function compileTerms(terms: GameTerms, title?: string, names: readonly string[] = terms.names ?? []): CompiledTerms {
  const byId = new Map<string, CompiledTerm>();
  for (const t of terms.terms) {
    if (!TERM_ID.test(t.id)) throw new Error(`${terms.game}: the term ${JSON.stringify(t.name)} has the id ${JSON.stringify(t.id)}, which is not lower case words joined by hyphens`);
    if (byId.has(t.id)) throw new Error(`${terms.game}: two terms have the id ${t.id}`);
    byId.set(t.id, { ...t, matchers: formMatchers(t.forms ?? [t.name], title) });
  }
  return { game: terms.game, terms: [...byId.values()], byId, names: nameItems(names, title), ...(terms.kinds === undefined ? {} : { kinds: terms.kinds }), ...(terms.goes === undefined ? {} : { goes: terms.goes }), ...(terms.foes === undefined ? {} : { foes: terms.foes }) };
}

const isTerm = (x: CompiledTerm | NameItem): x is CompiledTerm => "id" in x;

/**
 * Every use of a term in `text`: start, end and term, leftmost first, the longest on a tie, never overlapping. A term's
 * word inside a thing's name (`CompiledTerms.names`) is the name's and is not a use; a name that is a term's word whole
 * is that term.
 */
export function findTerms(c: CompiledTerms, text: string): readonly TermHit[] {
  let texts = read.get(c);
  if (texts === undefined) read.set(c, (texts = new Map()));
  let hits = texts.get(text);
  if (hits === undefined) {
    hits = c.names.length === 0 ? findHits(c.terms, text) : findHits<CompiledTerm | NameItem>([...c.terms, ...c.names], text).filter((h): h is TermHit => isTerm(h.term));
    if (texts.size >= READ_MAX) texts.delete(texts.keys().next().value!);
    texts.set(text, hits);
  }
  return hits;
}

/**
 * The texts read so far, for a page that asks after the same few titles each time it is drawn: a text is looked through by
 * some hundred patterns. Measured 2026-12-23: 5 to 18 ms of every play of a card. The oldest goes past `READ_MAX`.
 */
const read = new WeakMap<CompiledTerms, Map<string, readonly TermHit[]>>();
const READ_MAX = 2000;

/** The distinct terms `texts` use, in order of first use. */
export function termsUsed(c: CompiledTerms, ...texts: readonly string[]): CompiledTerm[] {
  const out: CompiledTerm[] = [];
  for (const t of texts) for (const h of findTerms(c, t)) if (!out.includes(h.term)) out.push(h.term);
  return out;
}

/** A status's row as a term: its name, and its note as the popout says it (the note's own "Name: " opening dropped, since the popout is titled with the name). */
export function statusRow(d: Pick<StatusDef, "id" | "name">, note: string): GameTerm {
  const said = note.startsWith(`${d.name}: `) ? note.slice(d.name.length + 2) : note;
  const short = `${said.charAt(0).toUpperCase()}${said.slice(1)}${/[.!?]$/.test(said) ? "" : "."}`;
  return { id: termIdOf(d.id), name: d.name, kind: "status", short, page: [short], rules: [], makes: [], reads: [] };
}

/** The status rows with the game's terms over them: a term of a status's id takes its row's place; the rest follow in their order. */
export function withStatusRows(rows: readonly GameTerm[], terms: GameTerms): GameTerms {
  const given = new Map(terms.terms.map((t) => [t.id, t]));
  const rowIds = new Set(rows.map((r) => r.id));
  return { ...terms, terms: [...rows.map((r) => given.get(r.id) ?? r), ...terms.terms.filter((t) => !rowIds.has(t.id))] };
}

// The shape of `wiki/ask.json` (the YARD kit's design 2.2; ask.ts writes it): here, beside the terms, so a game's page
// reads the file it fetches with no more of the wiki than the registry (the shell's no-game lint lets only this file and
// the matcher into a bundle).

export type AskKind = "term" | "card" | "trophy" | "foe" | "rule";

export type AskPage = {
  readonly id: string;
  readonly kind: AskKind;
  readonly title: string;
  /** A term's popout. */
  readonly short?: string;
  /** Every line of the page, joined by line breaks. */
  readonly text: string;
  readonly links: readonly string[];
  /** A term's makers and readers, as page ids. */
  readonly makes?: readonly string[];
  readonly reads?: readonly string[];
  /** The words a player brings for it (`GameTerms.asks`): in the file they are its text's last line, `OTHER_WORDS`. */
  readonly asks?: readonly string[];
  /** The questions it answers (`GameTerms.questions`): in the file each is a line of its text too (`questionLine`). */
  readonly questions?: readonly Question[];
};

/**
 * A question and its answer as one line of a page's text. They are said there because the site's ask picks its pages by
 * their text and answers from it; a page in the game draws them apart, and takes these lines off again (the shell's
 * `parseAskFile`).
 */
export const questionLine = (x: Pick<Question, "q" | "a">): string => `${x.q} ${x.a}`;

/**
 * How a page's text in the file opens its line of `asks`. They are said there, beside "Makes it:", because the site's
 * ask ranks pages by their text's words; a page in the game takes the line off again (the shell's `parseAskFile`).
 */
export const OTHER_WORDS = "Other words for it: ";

/** A rule as a page: its id, a title and its words. */
export type AskRule = { readonly id: string; readonly title: string; readonly text: string };

/** A page the file holds back until the run has reached its act: a foe first met there, or a page of the game's own that tells of it (pack.ts `PackWikiData.foldsFrom`). */
export type LaterPage = AskPage & { readonly act: number; /** No answer names it before its act (`GameTerms.unsaid`). */ readonly unsaid?: true };

/**
 * A page the file holds back until each foe of `met` (a page id, `e:<foe>`) has stood in front of the player: the foe one
 * comes back as when it falls, and the page of the one that does with the ways to them (pack.ts `PackWikiData.comesBack`).
 * It takes the place of a page of its id.
 */
export type MetPage = AskPage & { readonly met: readonly string[] };

/**
 * `later` and `met`: the pages held back, which a reader that knows nothing of them passes over; absent for a game with none.
 * `relic`: what the game calls a page of kind "trophy", one of them and many ("relic", "relics"), which the site's ask says.
 */
export type AskFile = { readonly v: 1; readonly game: string; readonly title: string; readonly relic?: readonly [one: string, many: string]; readonly build: string; readonly pages: readonly AskPage[]; readonly later?: readonly LaterPage[]; readonly met?: readonly MetPage[] };

/** The file's pages for a run that has come as far as `act`, and those still held back. */
export function pagesAt(file: AskFile, act: number): { readonly pages: readonly AskPage[]; readonly held: readonly LaterPage[] } {
  const later = file.later ?? [];
  return { pages: [...file.pages, ...later.filter((p) => p.act <= act)], held: later.filter((p) => p.act > act) };
}

/** The page a thing has in `wiki/ask.json`: `t:` a term (a status by its term), `c:` a card, `r:` a trophy, `e:` a foe, `u:` a rule. */
export function pageOf(ref: Ref): string {
  switch (ref.kind) {
    case "card":
      return `c:${ref.id}`;
    case "trophy":
      return `r:${ref.id}`;
    case "foe":
      return `e:${ref.id}`;
    case "status":
      return `t:${termIdOf(ref.id)}`;
    case "rule":
      return `u:${ref.id}`;
  }
}

/**
 * A sign the game's page draws over a foe for what it does next, with the sentence that explains it (the shell's
 * `WikiParts.meant`, which the wiki's tables of turns are read from). `at`: whom it is for, where that is not the player.
 * `hurts`: whose health the number takes, each of its `times`: the player's, or the other thing they guard.
 */
export type Meant = {
  readonly glyph: string;
  readonly n: number | null;
  readonly times: number;
  readonly say: string;
  readonly at?: string;
  readonly hurts?: "you" | "other";
  readonly tone?: "hurts" | "quiet";
};
