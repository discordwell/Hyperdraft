// The questions a game's pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed.
//
// - The same question (`questionAsked`: the same kind of question in the same words, but for the small ones) has its
//   author's answer at once, and no model is asked.
// - One in other words is never taken for it. The nearest few stand under the answer for the player to choose from
//   (`questionsLike`), where a wrong one costs nothing, while the search and the model answer as before.
//
// Regression (2026-12-22, a game's 88 questions, each of their 303 wordings asked with that wording taken out): how
// alike two bags of words are found 29 of them, took 18 for another question, and gave 23 of 300 plain questions
// ("What does Mud do?") the answer to something else; stricter bounds lost the right ones first. Asked how to calm a
// thing, it said whether a calm lets one out. The right one is among the nearest three half the time.
//
// Both reduce a question to what it asks about: each page of the game it names, by its name, a form or a player's word
// for it, and the stem of its other words. For the nearest, a word counts by how few of the game's questions say it.
//
// Pure: the panel and the tests read it alike.

import { findHits, nameMatchers } from "../../../wiki/src/match.ts";
import type { AskPage, CompiledTerms, Question } from "../../../wiki/src/registry.ts";

const words = (s: string): string[] => s.split(" ");
/** The small words: a question is the same with others of them, once its kind is the same (`kindOf`). */
const SMALL = new Set(
  words(
    "a an the my mine your our i i'm i've i'd i'll me you we us it its it's do does did can could will would is are am was were be been should may might must have has had if when what what's which who whom whose how why where please tell explain so and ok okay hey hello just really actually there",
  ),
);
/** The words that say little of what a question asks about, for how near two are. */
const LITTLE = new Set([
  ...SMALL,
  ...words(
    "this that these those they them their there's one ones being doing done don't doesn't didn't isn't aren't can't couldn't won't shouldn't having get gets got gotten getting give gives make makes made making let lets go goes going went gone come comes coming came or but then than as at between by for from in into next of off on onto out over to up with within without about again also only still yet even ever any anything some something all each every both much many more most few lot exactly happen happens happened thing things way ways game mean means work works kind turn's",
  ),
]);

/** The short forms as they are typed with no apostrophe ("didnt", "whats"), each with its own; none is a word by itself. */
const SHORT = new Map(words("i'm i've you're they're that's there's what's who's where's how's don't doesn't didn't isn't aren't wasn't weren't can't couldn't won't wouldn't shouldn't haven't hasn't").map((w) => [w.replace("'", ""), w]));
/** A question with its apostrophes straight, and put back where the typing left them out. */
const typed = (q: string): string => q.replace(/’/gu, "'").replace(/\p{L}+/gu, (w) => SHORT.get(w.toLowerCase()) ?? w);

/**
 * What a question wants back, by how it opens: a way to do it, a yes or a no, a number, a reason, a time, one of some,
 * what follows. Two that name the same things and want something else are two questions.
 */
type Kind = "way" | "yes" | "number" | "why" | "when" | "which" | "who" | "where" | "follows" | "bare";
const OPENS: readonly (readonly [Kind, RegExp])[] = [
  ["number", /^how (many|much|long|often|far|big|hard)\b/],
  ["why", /^(why|how come)\b/],
  ["way", /^(how|is there (a|any) way|any way|what's the (best )?way|ways? to)\b/],
  ["follows", /^what( would| will|'ll)? happens?\b|^what (if|about)\b/],
  ["yes", /^(if|when)\b.*,? (do|does|can|will|is|are|am|should)\b/],
  ["when", /^when\b/],
  ["which", /^(which|what|what's)\b/],
  ["who", /^(who|whom|whose)\b/],
  ["where", /^where\b/],
  ["yes", /^(do|does|did|can|could|is|are|am|will|would|should|has|have|must|may|was|were|isn't|aren't|don't|doesn't|can't|won't)\b/],
];
const POLITE = /^(?:(?:so|and|but|ok|okay|hey|hello|wait|please|tell me|explain)[ ,]+)+/;
function kindOf(q: string): Kind {
  const s = q.toLowerCase().trim().replace(POLITE, "");
  return OPENS.find(([, re]) => re.test(s))?.[0] ?? "bare";
}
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

/** The stems of a text's words but for those of `less`. */
const stemsIn = (text: string, less: ReadonlySet<string>): string[] => (text.toLowerCase().match(/[\p{L}\p{N}]+(?:'\p{L}+)?/gu) ?? []).filter((w) => !less.has(w)).map(stemOf);

/** What a question says: the ids of the pages it names, and the stems of its other words but for those of `less`. */
function gistOf(q: string, names: Names, less: ReadonlySet<string>): ReadonlySet<string> {
  const said = findHits(names.items, q);
  let rest = "";
  let at = 0;
  for (const h of said) {
    rest += `${q.slice(at, h.start)} `;
    at = h.end;
  }
  rest += q.slice(at);
  return new Set([...said.map((h) => h.term.id), ...stemsIn(rest, less).map((w) => names.stems.get(w) ?? w)]);
}

/** A question of the game's own and the page that answers it. */
export type Answered = { readonly page: string; readonly question: Question };
/**
 * One wording of it: its kind; all it says but the small words, a page by its id (`all`) or by the words that name it here
 * (`said`); and what it is about.
 */
type Wording = { readonly of: Answered; readonly kind: Kind; readonly all: string; readonly said: string; readonly gist: ReadonlySet<string> };
type Index = { readonly names: Names; readonly wordings: readonly Wording[]; readonly weight: (word: string) => number };

const kept = new WeakMap<readonly AskPage[], { readonly terms: CompiledTerms | null; readonly index: Index }>();
const allOf = (q: string, names: Names): string => [...gistOf(q, names, SMALL)].sort().join(" ");
const saidOf = (q: string): string => [...new Set(stemsIn(q, SMALL))].sort().join(" ");

/** Every wording of every question the pages answer, made ready to compare; kept for the pages it was made from. */
function indexOf(pages: readonly AskPage[], terms: CompiledTerms | null): Index {
  const had = kept.get(pages);
  if (had !== undefined && had.terms === terms) return had.index;
  const names = naming(pages, terms);
  const answered = pages.flatMap((p) => (p.questions ?? []).map((question): Answered => ({ page: p.id, question })));
  const wordings = answered.flatMap((of) => [of.question.q, ...(of.question.also ?? [])].map(typed).map((q): Wording => ({ of, kind: kindOf(q), all: allOf(q, names), said: saidOf(q), gist: gistOf(q, names, LITTLE) })));
  const saidBy = new Map<string, Set<Answered>>();
  for (const w of wordings) for (const t of w.gist) saidBy.set(t, (saidBy.get(t) ?? new Set()).add(w.of));
  const index: Index = { names, wordings, weight: (t) => Math.log(1 + answered.length / (saidBy.get(t)?.size ?? 1)) };
  kept.set(pages, { terms, index });
  return index;
}

/**
 * The question of the game's own that `asked` is, in its words or one of its other wordings; null where none is, or two
 * are. Of two that name the same pages, it is the one that names them by the words asked: "How do I heal?" and "How do I
 * make a card better?" both ask of the stop that does either.
 */
export function questionAsked(asked: string, pages: readonly AskPage[], terms: CompiledTerms | null): Answered | null {
  const q = typed(asked);
  const { names, wordings } = indexOf(pages, terms);
  const all = allOf(q, names);
  if (all === "") return null;
  const kind = kindOf(q);
  const same = wordings.filter((w) => w.kind === kind && w.all === all);
  const one = (ws: readonly Wording[]): Answered | null => (new Set(ws.map((w) => w.of)).size === 1 ? ws[0]!.of : null);
  const said = saidOf(q);
  return one(same) ?? one(same.filter((w) => w.said === said));
}

/** The game's own question in its very words: one chosen from those offered. */
export function questionChosen(asked: string, pages: readonly AskPage[]): Answered | null {
  for (const p of pages) for (const question of p.questions ?? []) if (question.q === asked) return { page: p.id, question };
  return null;
}

/** How alike two gists are, from 0 to 1: the weight of what both say over the weight of what either says. */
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

/** Less alike than this is another matter, and is not offered. */
const OFFERED = 0.2;
/** The most questions offered under an answer. */
const MOST_OFFERED = 3;

/** The game's own questions nearest to `asked`, but for the one it is, nearest first: for the player to choose from. */
export function questionsLike(asked: string, pages: readonly AskPage[], terms: CompiledTerms | null): readonly Answered[] {
  const q = typed(asked);
  const { names, wordings, weight } = indexOf(pages, terms);
  const gist = gistOf(q, names, LITTLE);
  const itself = questionAsked(q, pages, terms);
  const best = new Map<Answered, number>();
  for (const w of wordings) {
    const like = likeness(gist, w.gist, weight);
    if (like >= OFFERED && w.of !== itself && like > (best.get(w.of) ?? 0)) best.set(w.of, like);
  }
  return [...best].sort((a, b) => b[1] - a[1]).slice(0, MOST_OFFERED).map(([x]) => x);
}
