// The ask box's answer with no model (the YARD kit's design 2.4): a search over the game's wiki file (ask.json beside
// the page; packages/wiki/src/registry.ts `AskFile`). Pages rank by a term named in the question (its name or a form,
// any case), then a page's whole title in it, then title words, then words of its text. A term's answer is its short,
// then the cards and trophies that make it; any other page's is its first line; the pages it rests on come with it.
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

/** The score of one page for a question; 0 is no match. */
export function scorePage(q: string, qTokens: readonly string[], p: AskPage, terms: CompiledTerms | null): number {
  let score = 0;
  if (p.kind === "term") {
    const hit = termFinders(p, terms)
      .map((re) => q.match(re)?.[0].length ?? 0)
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
  return pages
    .map((p, i) => ({ p, i, s: scorePage(q, qTokens, p, terms) }))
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
 * A term page's line on how to make it that the question asks for: of its lines "To <verb> ...", the one whose verb the
 * question says ("give" in "how do I give a foe Cracks"); for a question of how with no such verb, the first. Null for
 * none.
 */
export function howLine(q: string, p: AskPage): string | null {
  const lines = p.text.split("\n").map((l) => l.trim()).filter((l) => /^To \p{L}/u.test(l));
  if (lines.length === 0) return null;
  const said = new Set(q.toLowerCase().match(/\p{L}+/gu) ?? []);
  const verb = (l: string) => l.split(/\s+/)[1]!.toLowerCase();
  return lines.find((l) => said.has(verb(l))) ?? (said.has("how") ? lines[0]! : null);
}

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
    const makers = (best.makes ?? []).map((id) => byId.get(id)).filter((p): p is AskPage => p !== undefined && (p.kind === "card" || p.kind === "trophy"));
    // How to make it: the page's own line for what the question asks ("To give a foe Cracks, ..."), else its makers.
    const how = howLine(q, best);
    const made = how !== null ? ` ${how}` : makers.length === 0 ? "" : ` Made by ${listed(makers.map((p) => p.title))}.`;
    // The makers the answer names first, then the rest, then what the page rests on.
    const named = how === null ? makers : [...makers.filter((p) => how.includes(p.title)), ...makers.filter((p) => !how.includes(p.title))];
    const links = [best.id, ...named.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
    return { answer: `${firstLine(best)}${made}`, pages: links.slice(0, MOST_LINKS) };
  }
  const links = [best.id, ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
  return { answer: firstLine(best), pages: links.slice(0, MOST_LINKS) };
}
