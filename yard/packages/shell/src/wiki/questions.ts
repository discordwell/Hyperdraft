// The questions a game's pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed in
// other words, so a question its author has answered gets that answer at once and no model is asked.
//
// Both are reduced to what they ask about (`gistOf`): each page of the game they name, by its name, a form or a player's
// word for it, and the stem of every other word that is not one of asking. How alike two gists are is the share of their
// words the two have in common, a word counted by how few of the game's questions say it: "highball" and "Drag" say what
// a question is about, "carriage" hardly does. An answer of the game's own is drawn as the whole answer, so a question
// is taken for another only where they are nearly one (`ALIKE`), and no question with another answer is as near
// (`APART`): the rest go to the search and the model, as before.
//
// Pure: the panel and the tests read it alike.

import { findHits, nameMatchers } from "../../../wiki/src/match.ts";
import type { AskPage, CompiledTerms, Question } from "../../../wiki/src/registry.ts";

/** The words a question is made of that say nothing of what it asks about. */
const ASKING = new Set(
  "a an the this that these those it its it's they them their there i i'm i've me my mine you your we our us he she one ones is are was were be been being am do does did doing done don't doesn't didn't isn't aren't can can't could couldn't will won't would should shouldn't may might must have has had having get gets got gotten getting give gives make makes made making let lets go goes going went gone come comes coming came what what's which who whose whom when where why how and or but so if then than as at between by for from in into next of off on onto out over to up with within without about again also just only still yet even ever any anything some something all each every both much many more most few lot really actually exactly please tell explain happen happens happened thing things way ways game mean means work works kind okay ok hey hello turn's".split(
    " ",
  ),
);

/** A word less its ending, so "caged" is said by "cage", "hits" by "hit" and "stopping" by "stop". */
const stemOf = (w: string): string => {
  const s = w.replace(/['’]s?$/u, "").replace(/(ings?|ed|es|s|e)$/u, "");
  return s.length < 3 ? w : s.replace(/([bdglmnprt])\1$/u, "$1");
};

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const anyCase = (re: RegExp): RegExp => new RegExp(re.source.replace(/^\(\?<own>.*?\)\|/u, ""), "giu");
const whole = (s: string): RegExp => new RegExp(`(?<![\\p{L}\\p{N}])${escape(s)}(?![\\p{L}\\p{N}])`, "giu");

/** What names each page: `matchers` find it as it is written, `stems` by another form of a one-word name ("galloping"). */
type Item = { readonly id: string; readonly matchers: readonly RegExp[] };
type Names = { readonly items: readonly Item[]; readonly stems: ReadonlyMap<string, string> };

/** Each page by the words that name it: its title, a term's forms, and the words a player brings for it; a thing's name first. */
function naming(pages: readonly AskPage[], terms: CompiledTerms | null): Names {
  const items = pages.flatMap((p): Item[] => {
    const asks = (p.asks ?? []).map(whole);
    if (p.kind === "rule") return asks.length === 0 ? [] : [{ id: p.id, matchers: asks }];
    if (p.kind !== "term") return [{ id: p.id, matchers: [...nameMatchers(p.title).map(anyCase), ...asks] }];
    const forms = terms?.byId.get(p.id.slice(2))?.matchers.map(anyCase) ?? [whole(p.title)];
    return [{ id: p.id, matchers: [...forms, ...asks] }];
  });
  const oneWord = pages.flatMap((p) => [...(p.kind === "term" ? [p.title] : []), ...(p.asks ?? [])].filter((n) => /^\p{L}{4,}$/u.test(n)).map((n) => [stemOf(n.toLowerCase()), p.id] as const));
  return { items, stems: new Map(oneWord.reverse()) };
}

/** What a question asks about: the ids of the pages it names, and the stems of its other words. */
function gistOf(q: string, names: Names): ReadonlySet<string> {
  const said = findHits(names.items, q);
  let rest = "";
  let at = 0;
  for (const h of said) {
    rest += `${q.slice(at, h.start)} `;
    at = h.end;
  }
  rest += q.slice(at);
  const words = (rest.toLowerCase().replace(/’/gu, "'").match(/[\p{L}\p{N}]+(?:'\p{L}+)?/gu) ?? []).filter((w) => !ASKING.has(w)).map(stemOf);
  return new Set([...said.map((h) => h.term.id), ...words.map((w) => names.stems.get(w) ?? w)]);
}

/** One wording of a question a page answers. */
type Wording = { readonly page: string; readonly question: Question; readonly gist: ReadonlySet<string> };
type Index = { readonly names: Names; readonly wordings: readonly Wording[]; readonly weight: (word: string) => number };

const kept = new WeakMap<readonly AskPage[], { readonly terms: CompiledTerms | null; readonly index: Index }>();

/** Every wording of every question the pages answer, made ready to compare; kept for the pages it was made from. */
function indexOf(pages: readonly AskPage[], terms: CompiledTerms | null): Index {
  const had = kept.get(pages);
  if (had !== undefined && had.terms === terms) return had.index;
  const names = naming(pages, terms);
  const wordings = pages.flatMap((p) => (p.questions ?? []).flatMap((question) => [question.q, ...(question.also ?? [])].map((q) => ({ page: p.id, question, gist: gistOf(q, names) }))));
  const saidBy = new Map<string, Set<Question>>();
  for (const w of wordings) for (const t of w.gist) saidBy.set(t, (saidBy.get(t) ?? new Set()).add(w.question));
  const all = new Set(wordings.map((w) => w.question)).size;
  const index: Index = { names, wordings, weight: (t) => Math.log(1 + all / (saidBy.get(t)?.size ?? 1)) };
  kept.set(pages, { terms, index });
  return index;
}

/** How alike two gists must be, from 0 to 1, for a question to be answered as the other. */
export const ALIKE = 0.62;
/** How much nearer it must be than to any question with another answer. */
export const APART = 0.06;

/** How alike two gists are: the weight of what both say over the weight of what either says. */
function likeness(a: ReadonlySet<string>, b: ReadonlySet<string>, weight: (w: string) => number): number {
  let both = 0;
  let either = 0;
  for (const w of a) {
    either += weight(w);
    if (b.has(w)) both += weight(w);
  }
  for (const w of b) if (!a.has(w)) either += weight(w);
  return either === 0 ? 0 : both / either;
}

/** Every question the pages answer by how alike it is to `q`, nearest first, each once by its nearest wording. */
export function nearest(q: string, pages: readonly AskPage[], terms: CompiledTerms | null): { readonly page: string; readonly question: Question; readonly like: number }[] {
  const index = indexOf(pages, terms);
  const gist = gistOf(q, index.names);
  const best = new Map<Question, { page: string; question: Question; like: number }>();
  for (const w of index.wordings) {
    const like = likeness(gist, w.gist, index.weight);
    if (like > (best.get(w.question)?.like ?? 0)) best.set(w.question, { page: w.page, question: w.question, like });
  }
  return [...best.values()].sort((a, b) => b.like - a.like);
}

/** The question of the game's own that `q` asks, and the page that answers it; null where none is it. */
export function questionAsked(q: string, pages: readonly AskPage[], terms: CompiledTerms | null): { readonly page: string; readonly question: Question } | null {
  const [first, ...rest] = nearest(q, pages, terms);
  if (first === undefined || first.like < ALIKE) return null;
  const other = rest.find((x) => x.question.a !== first.question.a);
  return other !== undefined && first.like - other.like < APART ? null : first;
}
