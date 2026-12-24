// The questions a game's pages answer (packages/wiki/src/registry.ts `GameTerms.questions`), found by a question typed.
//
// - The same question (`questionAsked`: the same kind of question in the same words, but for the small ones) has its
//   author's answer at once, and no model is asked.
// - One in other words has the answer of the question it fits best (`questionsFitting`), under that question's own words,
//   so a player sees what was answered; where a second fits about as well, that one's too.
// - The next few stand under the answer for the player to choose from (`questionsLike`).
//
// How well a question fits (`fitting`) is read from all that is written of it: its nearest wording, every wording
// together, and its answer. A word counts by how few of the game's questions say it, so a name or a rare word decides and
// a common one hardly does. What a question asks about is each page of the game it names, by its name, a form or a
// player's word for it, and the stem of its other words.
//
// Measured (2026-12-22, the questions of seven games, each wording asked with that wording taken out): the right one is
// first for 70 in 100 and one of the first two for 82. Before, one in other words was only ever offered, never answered,
// since how alike two wordings are took 18 of 303 for another question.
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
/** The words that say little of what a question asks about: they count for less in how well one fits. */
const LITTLE = words(
  "this that these those they them their there's one ones being doing done don't doesn't didn't isn't aren't can't couldn't won't shouldn't having get gets got gotten getting give gives make makes made making let lets go goes going went gone come comes coming came or but then than as at between by for from in into next of off on onto out over to up with within without about again also only still yet even ever any anything some something all each every both much many more most few lot exactly happen happens happened thing things way ways game mean means work works kind turn's card cards",
);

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

const LITTLE_STEMS = new Set(LITTLE.map(stemOf));
/** Whether a text says nothing but small words and those that say little. */
export const saysLittle = (text: string): boolean => stemsIn(text, SMALL).every((w) => LITTLE_STEMS.has(w));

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
 * One wording of it: its kind; all it says but the small words, a page by its id (`all`, and one by one in `full`) or by
 * the words that name it here (`said`).
 */
type Wording = { readonly of: Answered; readonly kind: Kind; readonly full: ReadonlySet<string>; readonly all: string; readonly said: string };
/** A question whole: its wordings, what they say together, and what its answer and its page's name say. */
type Whole = { readonly of: Answered; readonly wordings: readonly Wording[]; readonly said: ReadonlySet<string>; readonly answer: ReadonlySet<string> };
/** `things`: the ids of the cards, trophies and foes. `weight`: what a word counts for, by how few questions say it. */
type Index = { readonly names: Names; readonly wordings: readonly Wording[]; readonly questions: readonly Whole[]; readonly things: ReadonlySet<string>; readonly weight: (word: string) => number };

const kept = new WeakMap<readonly AskPage[], { readonly terms: CompiledTerms | null; readonly index: Index }>();
const allOf = (gist: ReadonlySet<string>): string => [...gist].sort().join(" ");
const saidOf = (q: string): string => [...new Set(stemsIn(q, SMALL))].sort().join(" ");

/** Every wording of every question the pages answer, made ready to compare; kept for the pages it was made from. */
function indexOf(pages: readonly AskPage[], terms: CompiledTerms | null): Index {
  const had = kept.get(pages);
  if (had !== undefined && had.terms === terms) return had.index;
  const names = naming(pages, terms);
  const full = (text: string): ReadonlySet<string> => gistOf(typed(text), names, SMALL);
  const questions = pages.flatMap((p) =>
    (p.questions ?? []).map((question): Whole => {
      const of: Answered = { page: p.id, question };
      const wordings = [question.q, ...(question.also ?? [])].map(typed).map((q): Wording => ({ of, kind: kindOf(q), full: full(q), all: allOf(full(q)), said: saidOf(q) }));
      return { of, wordings, said: new Set(wordings.flatMap((w) => [...w.full])), answer: new Set([...full(question.a), ...full(p.title)]) };
    }),
  );
  const saidBy = new Map<string, number>();
  for (const x of questions) for (const t of new Set([...x.said, ...x.answer])) saidBy.set(t, (saidBy.get(t) ?? 0) + 1);
  // A word no question says is rarer than one that one of them does.
  const weight = (t: string): number => Math.log(1 + questions.length / (saidBy.get(t) ?? 0.5)) * (LITTLE_STEMS.has(t) ? LITTLE_SAYS : 1);
  const things = new Set(pages.filter((p) => p.kind === "card" || p.kind === "trophy" || p.kind === "foe").map((p) => p.id));
  const index: Index = { names, wordings: questions.flatMap((x) => x.wordings), questions, things, weight };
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
  const all = allOf(gistOf(q, names, SMALL));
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

/**
 * What each reading of a question adds to how well it fits: 1 for its nearest wording, and these beside it. An answer
 * says things in passing, so its words count for half of a wording's.
 * Regression (2026-12-22, one game's own test): "How do I win a fight?" had the answer of "How do I get health back?",
 * which ends "Winning a fight heals nothing by itself."
 */
const FIT = { wordings: 1, answer: 0.5, kind: 0.4, page: 0.45 } as const;
/** What a word that says little counts for, beside another as rare. */
const LITTLE_SAYS = 0.6;
/** A fit under this is another matter, and is not offered. */
const OFFERED = 0.25;
/** The most questions offered under an answer. */
const MOST_OFFERED = 3;
/**
 * The least fit of a question whose answer is given, by what else could answer: no page the asked one names, one it names,
 * or one that is nearly all it says ("Where is the store?") or that a player's phrase for it names, whose own words are
 * then the answer unless the question is the same but for a word.
 */
const ANSWERS = { nothing: 0.45, page: 0.5, pageAlone: 0.85 } as const;
export type Else = keyof typeof ANSWERS;
/** A second question that fits this share as well as the first has its answer given beside it. */
const AS_WELL = 0.8;

type Fitting = { readonly of: Answered; readonly fit: number };

/**
 * How well each of the game's own questions fits `asked`, from 0 to 1, best first. One that says nothing of a card, a
 * trophy or a foe that `asked` names fits it not at all: what holds of one card is no answer about another.
 */
function fitting(asked: string, pages: readonly AskPage[], terms: CompiledTerms | null): readonly Fitting[] {
  const q = typed(asked);
  const { names, questions, things, weight } = indexOf(pages, terms);
  const gist = [...gistOf(q, names, SMALL)];
  const kind = kindOf(q);
  const sum = (ws: Iterable<string>): number => [...ws].reduce((n, w) => n + weight(w), 0);
  const all = sum(gist);
  if (all === 0) return [];
  return questions
    .map((x): Fitting => {
      const of = x.of;
      if (gist.some((w) => things.has(w) && w !== of.page && !x.said.has(w) && !x.answer.has(w))) return { of, fit: 0 };
      const nearest = Math.max(...x.wordings.map((w) => (2 * sum(gist.filter((t) => w.full.has(t)))) / (all + sum(w.full))));
      const said = sum(gist.filter((t) => x.said.has(t))) / all;
      const answered = sum(gist.filter((t) => !x.said.has(t) && x.answer.has(t))) / all;
      if (said + answered === 0) return { of, fit: 0 };
      const same = (x.wordings.some((w) => w.kind === kind) ? FIT.kind : 0) + (gist.includes(of.page) ? FIT.page : 0);
      return { of, fit: (nearest + FIT.wordings * said + FIT.answer * answered + same) / (1 + FIT.wordings + FIT.kind + FIT.page) };
    })
    .filter((x) => x.fit > 0)
    .sort((a, b) => b.fit - a.fit);
}

/** The game's own question that answers one asked in other words, and a second where it fits about as well; none where none does. */
export function questionsFitting(asked: string, pages: readonly AskPage[], terms: CompiledTerms | null, or: Else): readonly Answered[] {
  const [first, second] = fitting(asked, pages, terms);
  if (first === undefined || first.fit < ANSWERS[or]) return [];
  return second !== undefined && second.fit >= first.fit * AS_WELL ? [first.of, second.of] : [first.of];
}

/** The game's own questions nearest to `asked`, but for the one it is, nearest first: for the player to choose from. */
export function questionsLike(asked: string, pages: readonly AskPage[], terms: CompiledTerms | null): readonly Answered[] {
  const itself = questionAsked(asked, pages, terms);
  return fitting(asked, pages, terms)
    .filter((x) => x.fit >= OFFERED && x.of !== itself)
    .slice(0, MOST_OFFERED)
    .map((x) => x.of);
}
