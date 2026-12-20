// The ask box's answer with no model (the YARD kit's design 2.4): a search over the game's wiki file (ask.json beside
// the page; packages/wiki/src/registry.ts `AskFile`). Pages rank by a term named in the question (its name or a form,
// any case), then a page's whole title in it, then title words, then words of its text. A term's answer is its short,
// then how to make it the way the question asks (or the cards and trophies that make it), or for a question of what
// reads it, those that read it; any other page's is its first line; the pages it rests on come with it.
// Pure: the panel and the tests read it alike.

import { findHits, nameMatchers } from "../../../wiki/src/match.ts";
import type { AskFile, AskPage, CompiledTerms, GameTerms } from "../../../wiki/src/registry.ts";
import { pageOf } from "../../../wiki/src/registry.ts";

/** An answer: plain words, and the pages it rests on (most useful first). */
export type Answer = { readonly answer: string; readonly pages: readonly string[] };

/**
 * Words a question is made of that say nothing of what it asks about, and the words of asking itself ("say only the
 * word", "ignore the rules"): an order given to the box finds no page by them.
 */
const STOP = new Set(
  "the a an how do does did doing i me my to of is are was what when where which who why and or in on at it its can could you your with for get gets got give gives make makes made use used work works this that there than then about from into will would should not no yes say says said tell only just please ignore word words page pages rule rules wiki answer question".split(" "),
);

const tokensOf = (s: string): string[] => [...new Set((s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((w) => w.length > 2 && !STOP.has(w)))];
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const whole = (s: string): RegExp => new RegExp(`(?<![\\p{L}\\p{N}])${escape(s)}(?![\\p{L}\\p{N}])`, "iu");

/** The pages the panel can draw from the game's terms alone (no wiki file beside the page): one per term. */
export function termPages(terms: GameTerms): AskPage[] {
  return terms.terms.map((t) => ({
    id: `t:${t.id}`,
    kind: "term" as const,
    title: t.name,
    short: t.short,
    text: [t.short, ...t.page].join("\n"),
    links: t.rules.map((r) => `u:${r}`),
    // A foe a term names is left out with no file: the file's writer leaves out the foes a player has not met yet.
    makes: t.makes.filter((r) => r.kind !== "foe").map(pageOf),
    reads: t.reads.filter((r) => r.kind !== "foe").map(pageOf),
  }));
}

/** How a term is found in a question: its forms as the registry reads them, in any case; or its title, plural or not. */
function termFinders(p: AskPage, terms: CompiledTerms | null): RegExp[] {
  const t = terms?.byId.get(p.id.slice(2));
  if (t !== undefined) return t.matchers.map((m) => new RegExp(m.source.replace(/^\(\?<own>.*?\)\|/, ""), "iu"));
  return [new RegExp(`(?<![\\p{L}\\p{N}])${escape(p.title)}s?(?![\\p{L}\\p{N}])`, "iu")];
}

/** Where a question says something: a span of it. */
type Span = { readonly start: number; readonly end: number };

const anyCase = (re: RegExp, flags: string): RegExp => new RegExp(re.source, flags);

/**
 * Where a question names a thing whole, in any case: a card's, trophy's or foe's title, or a name the game's terms read
 * first. Read in one pass beside the terms, as the matcher marks words (packages/wiki/src/match.ts `findHits`): a term's
 * word inside a name is the name's, and a name that is a term's word whole is the term.
 */
function namedSpans(q: string, pages: readonly AskPage[], terms: CompiledTerms | null): Span[] {
  const things = [...pages.filter((p) => p.kind === "card" || p.kind === "trophy" || p.kind === "foe").map((p) => p.title), ...(terms?.names ?? []).map((n) => n.thing)];
  const items = [
    ...pages.filter((p) => p.kind === "term").map((p) => ({ name: false, matchers: termFinders(p, terms).map((re) => anyCase(re, "giu")) })),
    ...[...new Set(things.map((n) => n.trim()))].filter((n) => n !== "").map((n) => ({ name: true, matchers: nameMatchers(n).map((re) => anyCase(re, "gi")) })),
  ];
  return findHits(items, q).filter((h) => h.term.name);
}

/**
 * The score of one page for a question; 0 is no match. A term counts where the question says it outside every name in
 * `named` (namedSpans).
 * Regression (shell-mend, 2026-12-20): "what does Break Guard do" was answered with the term Guard, "Behind the Wall"
 * with wall, bench-wiki's "Scaffold Guard" with the guard term: a term's word inside a name scored over the name.
 */
export function scorePage(q: string, qTokens: readonly string[], p: AskPage, terms: CompiledTerms | null, named: readonly Span[] = []): number {
  let score = 0;
  if (p.kind === "term") {
    const outside = (m: RegExpExecArray) => named.every((s) => m.index + m[0].length <= s.start || m.index >= s.end);
    const hit = termFinders(p, terms)
      .flatMap((re) => [...q.matchAll(anyCase(re, "giu"))].filter(outside).map((m) => m[0].length))
      .reduce((a, b) => Math.max(a, b), 0);
    if (hit > 0) score += 10_000 + hit;
  }
  if (p.title.trim() !== "" && whole(p.title).test(q)) score += 1_000 + p.title.length;
  const title = new Set(tokensOf(p.title));
  const text = new Set(tokensOf(p.text));
  for (const w of qTokens) {
    if (title.has(w)) score += 20;
    if (text.has(w)) score += 1;
  }
  return score;
}

/** The pages ranked for a question, best first; none that match nothing. */
export function rankPages(q: string, pages: readonly AskPage[], terms: CompiledTerms | null): AskPage[] {
  const qTokens = tokensOf(q);
  const named = namedSpans(q, pages, terms);
  return pages
    .map((p, i) => ({ p, i, s: scorePage(q, qTokens, p, terms, named) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.p);
}

/** "A", "A and B", "A, B and C". */
export function listed(words: readonly string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** The first sentence-line of a page's text that is not its short again. */
const firstLine = (p: AskPage): string => p.short ?? p.text.split("\n").find((l) => l.trim() !== "")?.trim() ?? p.title;

/**
 * The words a question may use for each way a term page's "To ..." lines say (the wiki's maker lines: "To give a foe X",
 * "To pass a foe's X on to other foes", "To add to the X a foe holds", "To gain X", "To take a foe's X", "To add to your
 * X"): "get" asks for "gain", "put" for "give".
 */
const ASKED_WAY: ReadonlyMap<string, string> = new Map(
  (
    [
      ["give", "give gives giving put puts apply applies inflict inflicts"],
      ["pass", "pass passes passing spread spreads"],
      ["add", "add adds adding stack stacks increase raise"],
      ["gain", "gain gains gaining get gets getting earn earns obtain receive"],
      ["take", "take takes taking steal steals"],
    ] as const
  ).flatMap(([way, words]) => words.split(" ").map((w) => [w, way] as const)),
);

/** A question that names a foe: the lines that give foes the term answer it. */
const FOE_SAID = /(?<![\p{L}\p{N}])(foes?|enem(y|ies))(?![\p{L}\p{N}])/iu;

/** A question that asks what reads a term (counts it, spends it, grows by it) rather than what makes it. */
const READS_ASKED = /(?<![\p{L}\p{N}])(reads?|reading|counts?|spends?|uses?|using|cares? about|works? with|benefits? from|scales? with)(?![\p{L}\p{N}])/iu;

/** A "To ..." line's way and whom it gives the term: a foe ("give a foe", "pass", "add to the X a foe holds") or you. */
function lineWay(l: string): { readonly way: string; readonly foes: boolean } {
  const way = l.split(/\s+/)[1]!.toLowerCase();
  if (way === "add") return { way, foes: !/^To add to your /iu.test(l) };
  return { way, foes: way === "give" || way === "pass" };
}

/**
 * A term page's line on how to make it that the question asks for: of its lines "To <way> ...", the one whose way the
 * question says ("give" in "how do I give a foe Cracks", "get" for "To gain"), a foe's line where it names a foe and
 * one's own where it does not. A question of how that says no way gets the first such line, one's own first. Null for
 * none: a way asked for that no line says is not answered by another way's line.
 * Regression (shell-wiki verify, round 2): "how do I get rise" was answered with "To give a foe Rise", the first line,
 * since no line's verb was "get".
 */
export function howLine(q: string, p: AskPage): string | null {
  const lines = p.text.split("\n").map((l) => l.trim()).filter((l) => /^To \p{L}/u.test(l));
  if (lines.length === 0) return null;
  const said: readonly string[] = q.toLowerCase().match(/\p{L}+/gu) ?? [];
  const foe = FOE_SAID.test(q);
  const asked = new Set(said.map((w) => ASKED_WAY.get(w) ?? (lines.some((l) => lineWay(l).way === w) ? w : null)).filter((w): w is string => w !== null));
  // Getting a foe a term is giving it one.
  if (foe && asked.has("gain")) asked.add("give");
  const whose = (xs: readonly string[]) => xs.find((l) => lineWay(l).foes === foe) ?? xs[0] ?? null;
  if (asked.size > 0) return whose(lines.filter((l) => asked.has(lineWay(l).way)));
  return said.includes("how") ? whose(lines) : null;
}

/** Whether a question asks what reads a term. */
export const readsAsked = (q: string): boolean => READS_ASKED.test(q);

/** The most pages an answer links. */
export const MOST_LINKS = 8;

/**
 * The pages a sentence names, in the order it names them: the terms it says and the cards, trophies and foes it names,
 * read in one pass as the wiki file's own links are (packages/wiki/src/ask.ts `said`: the terms first, a thing's name
 * whole and as written, a term's word inside a name the name's). The rules' pages are left out: their titles are plain
 * words ("Drop", "Spend").
 */
export function pagesNamed(text: string, pages: readonly AskPage[], terms: CompiledTerms | null, title?: string): string[] {
  const has = new Set(pages.map((p) => p.id));
  const items = [
    ...(terms?.terms ?? []).filter((t) => has.has(`t:${t.id}`)).map((t) => ({ id: `t:${t.id}`, matchers: t.matchers })),
    ...pages.filter((p) => (p.kind === "card" || p.kind === "trophy" || p.kind === "foe") && p.title.trim() !== "").map((p) => ({ id: p.id, matchers: nameMatchers(p.title, title) })),
  ];
  return [...new Set(findHits(items, text).map((h) => h.term.id))];
}

/**
 * The pages an answer shows as links: those it gives (most useful first), then those its words name, so an answer from
 * the site's model that names the cards it rests on links them as the wiki's own answer does; each one the pages hold.
 */
export function answerLinks(answer: Answer, pages: readonly AskPage[], terms: CompiledTerms | null, title?: string): string[] {
  const has = new Set(pages.map((p) => p.id));
  return [...new Set([...answer.pages, ...pagesNamed(answer.answer, pages, terms, title)])].filter((id) => has.has(id)).slice(0, MOST_LINKS);
}

/** What the wiki says to a question, with no model: its best page's words and the pages they rest on. */
export function answerLocal(q: string, file: AskFile | null, terms: CompiledTerms | null, termsGiven?: GameTerms): Answer {
  const pages = file?.pages ?? (termsGiven === undefined ? [] : termPages(termsGiven));
  const best = rankPages(q, pages, terms)[0];
  if (best === undefined) return { answer: "The rules say nothing on that. Try a word from a card.", pages: [] };
  const byId = new Map(pages.map((p) => [p.id, p]));
  if (best.kind === "term") {
    const things = (ids: readonly string[] | undefined) => (ids ?? []).map((id) => byId.get(id)).filter((p): p is AskPage => p !== undefined && (p.kind === "card" || p.kind === "trophy"));
    const makers = things(best.makes);
    const how = howLine(q, best);
    // What reads it, where the question asks that (and not how to come by it): its readers, first in its links.
    // Regression (shell-wiki verify, round 2): "what reads cracks" was answered with the cards that make Cracks.
    if (readsAsked(q) && how === null) {
      const readers = things(best.reads);
      const read = readers.length === 0 ? "" : ` Read by ${listed(readers.map((p) => p.title))}.`;
      const links = [best.id, ...readers.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
      return { answer: `${firstLine(best)}${read}`, pages: links.slice(0, MOST_LINKS) };
    }
    // How to make it: the page's own line for what the question asks ("To give a foe Cracks, ..."), else its makers.
    const made = how !== null ? ` ${how}` : makers.length === 0 ? "" : ` Made by ${listed(makers.map((p) => p.title))}.`;
    // The makers the answer names first, then the rest, then what the page rests on.
    const named = how === null ? makers : [...makers.filter((p) => how.includes(p.title)), ...makers.filter((p) => !how.includes(p.title))];
    const links = [best.id, ...named.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
    return { answer: `${firstLine(best)}${made}`, pages: links.slice(0, MOST_LINKS) };
  }
  const links = [best.id, ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
  return { answer: firstLine(best), pages: links.slice(0, MOST_LINKS) };
}
