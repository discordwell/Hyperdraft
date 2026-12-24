// The ask box's answer with no model (the YARD kit's design 2.4): a search over the game's wiki file (ask.json beside
// the page; packages/wiki/src/registry.ts `AskFile`). Pages rank by a term named in the question (its name or a form,
// any case), then a page's whole title in it, then title words, then words of its text. A term's answer is its short,
// then how to make it the way the question asks (or the cards and trophies that make it), or for a question of what
// reads it, those that read it, or for one of how it is lost, the sentences that say what takes it; a foe's is its
// health and its moves; any other page's is its first line; the pages it rests on come with it. A page the question does
// not name, and only shares words with, is a guess: the answer says so.
// A question the game's own pages answer in so many words (`questionAsked`) has that answer before any of this, and one
// in other words the answer of the question it fits best (`questionsFitting`), unless it asks only what a page is.
// Pure: the panel and the tests read it alike.

import { findHits, nameMatchers } from "../../../wiki/src/match.ts";
import type { AskFile, AskPage, CompiledTerms, GameTerms, LaterPage } from "../../../wiki/src/registry.ts";
import { questionLine } from "../../../wiki/src/registry.ts";
import { termPages } from "./pages.ts";
import type { Answered } from "./questions.ts";
import { questionAsked, questionChosen, questionsFitting, saysLittle } from "./questions.ts";

/**
 * An answer: plain words, and the pages it rests on (most useful first). `term` is the name of the term a question asks
 * only the meaning of (`meaningAsked`), and `asked` the game's own question that it asks (`questionAsked`): either heads
 * the answer, whose words are its page's own and all that was asked, so no model is asked for another. `fits`: the game's own question it fits best, whose
 * answer this is, and a second that fits about as well, whose answer stands beside it; each is drawn under its own words. `named`: the question says its page's name, or a player's word for it, and does not only share words with its text. `held`: the
 * page it names, which the file holds back until a run has come to its act: the answer is that and a press that opens it.
 * `road`: the pages of what stands on the road and gives what it asks for, each a row under the answer.
 */
export type Answer = { readonly answer: string; readonly pages: readonly string[]; readonly term?: string; readonly asked?: string; readonly fits?: readonly Answered[]; readonly named?: boolean; readonly held?: string; readonly road?: readonly string[] };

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

/** Whether a page tells of what can stand at a stop of the road (registry.ts `OwnPage.event`). */
const onRoad = (p: AskPage): boolean => p.id.startsWith("v:");

/** A page's whole title as a question says it, in any case; that of a foe, or of what stands on the road, without its "The" too, and a foe's one or several ("the heelers"). */
const titleSaid = (p: AskPage): RegExp => (p.kind === "foe" ? new RegExp(`(?<![\\p{L}\\p{N}])${escape(bareName(p))}s?(?![\\p{L}\\p{N}])`, "iu") : whole(onRoad(p) ? bareName(p) : p.title));
const bareName = (p: AskPage): string => p.title.replace(/^The /u, "");
const saysTitle = (q: string, p: AskPage): boolean => titleSaid(p).test(q);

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
 * What a question adds to a page's score by naming a card or trophy by what is plainly its name (`plainlyNamed`), by
 * saying a term, a title whole, a player's one word for the page, or a word of its title. `asked` is also the least score
 * of a page the question names, by its own name or a player's word for it.
 */
const WORTH = { thing: 20_000, term: 10_000, title: 1_000, asked: 500, titleWord: 20 } as const;

/**
 * Whether a question names a card or trophy by what can only be its name: one of two words or more, or one written with
 * a capital inside the sentence. It asks about that thing, whatever words of the rules it says beside it.
 * Regression (2026-12-22, a player's own question): "what does the Folded Deck do at a ride?" was answered with what a
 * ride is.
 */
function plainlyNamed(q: string, p: AskPage): boolean {
  if (p.kind !== "card" && p.kind !== "trophy") return false;
  const name = p.title.trim().replace(/[?!.]+$/u, "");
  if (name === "") return false;
  return [...q.matchAll(anyCase(whole(name), "giu"))].some((m) => /\s/u.test(name) || (m.index > 0 && /^\p{Lu}/u.test(m[0]) && q !== q.toUpperCase()));
}

/**
 * What the words a player brings for a page (`AskPage.asks`) add to its score where the question says them outside every
 * name, phrases ("got out") apart from single words ("shield"): each its letters, and each of its words as a title's.
 * Regression (2026-12-21): of 45 questions in a player's own words ("Why did the monster hit harder after it got out?",
 * "How do I heal?", "How do I get a shield?") the right page came first for 5.
 */
function askedBy(q: string, p: AskPage, outside: (m: RegExpExecArray) => boolean): { readonly phrases: number; readonly words: number } {
  const said = (p.asks ?? []).filter((w) => [...q.matchAll(anyCase(whole(w), "giu"))].some(outside));
  const worth = (xs: readonly string[]) => xs.reduce((n, x) => n + x.length + WORTH.titleWord * x.split(" ").length, 0);
  return { phrases: worth(said.filter((w) => w.includes(" "))), words: worth(said.filter((w) => !w.includes(" "))) };
}

/**
 * The score of one page for a question; 0 is no match. A term counts where the question says it outside every name in
 * `named` (namedSpans). A phrase a player brings for a page names it as a term's own name does; a single word of theirs
 * ranks under any name the question says, and over the words of the pages' text.
 * Regression (shell-mend, 2026-12-20): "what does Break Guard do" was answered with the term Guard, "Behind the Wall"
 * with wall, bench-wiki's "Scaffold Guard" with the guard term: a term's word inside a name scored over the name.
 */
export function scorePage(q: string, qTokens: readonly string[], p: AskPage, terms: CompiledTerms | null, named: readonly Span[] = []): number {
  let score = 0;
  const outside = (m: RegExpExecArray) => named.every((s) => m.index + m[0].length <= s.start || m.index >= s.end);
  const asked = askedBy(q, p, outside);
  const hit =
    p.kind !== "term"
      ? 0
      : termFinders(p, terms)
          .flatMap((re) => [...q.matchAll(anyCase(re, "giu"))].filter(outside).map((m) => m[0].length))
          .reduce((a, b) => Math.max(a, b), 0);
  if (hit > 0) score += WORTH.term + hit;
  if (p.title.trim() !== "" && saysTitle(q, p)) score += WORTH.title + p.title.length;
  if (asked.phrases > 0) score += WORTH.term + WORTH.title + asked.phrases;
  if (asked.words > 0) score += WORTH.asked + asked.words;
  const title = new Set(tokensOf(p.title));
  const text = new Set(tokensOf([p.text, ...(p.questions ?? []).map(questionLine)].join("\n")));
  for (const w of qTokens) {
    if (title.has(w)) score += WORTH.titleWord;
    if (text.has(w)) score += 1;
  }
  return score;
}

/**
 * A question of how a thing works, up to its verb: "how does Shatter work?", "explain how Cairns work with walls". Not
 * where "I", "you" or "we" is the one that does it ("how do I skip Work?").
 */
const WORKS_ASKED =
  /(?<![\p{L}\p{N}])how\s+(?!(?:(?:exactly|do|does|did|would|will|can|should|is|are)\s+)*(?:i|you|we)(?![\p{L}\p{N}]))(?:[^?.!;]*?\s)?(works?|working)(?=\s*(?:$|[?.!,;:)]|(?:with|on|in|against|when|if|for|at|here|exactly|together|and|or|between)(?![\p{L}\p{N}])))/iu;
/** A word that makes the "work" after it a noun: "in a Work", "at every Work". */
const NOUN_AFTER = /(?<![\p{L}\p{N}])(an?|the|my|your|his|her|its|their|this|that|each|every|one|per|next|another|in|during|of|at|after|before|until|by|through)\s+$/iu;

/**
 * The question with that verb blanked, every other letter in its place, so it names no term; `named` are the names in it,
 * whose own words make no noun ("how does Dig In work?").
 * Regression (2026-12-21): in a game with a term "Work", "how does Shatter work?" was answered with that term's page, as
 * were 189 of its 190 cards, trophies and foes: the question's own verb read as the term.
 */
function withoutWorks(q: string, named: readonly Span[]): string {
  const m = WORKS_ASKED.exec(q);
  if (m === null) return q;
  const end = m.index + m[0].length;
  const verb = end - m[1]!.length;
  const noun = NOUN_AFTER.exec(q.slice(0, verb));
  if (noun !== null && !named.some((n) => n.start <= noun.index && noun.index < n.end)) return q;
  return `${q.slice(0, verb)}${" ".repeat(end - verb)}${q.slice(end)}`;
}

/** "The rest of my hand": what is left, no stop of a map ("What happens to the rest of my hand?" asks of no Rest). */
const LEFT_OVER = /(?<=(?<![\p{L}\p{N}])the\s+)rest(?=\s+of(?![\p{L}\p{N}]))/giu;

/** The pages ranked for a question, best first, each with its score; none that match nothing. */
function ranked(question: string, pages: readonly AskPage[], terms: CompiledTerms | null): { readonly p: AskPage; readonly s: number }[] {
  const named = namedSpans(question, pages, terms);
  const q = withoutWorks(question, named).replace(LEFT_OVER, "    ");
  const qTokens = tokensOf(q);
  // Beside a foe it names, a thing is what the foe did something with ("Lost Property ate my Pebble").
  const things = !pages.some((p) => p.kind === "foe" && saysTitle(q, p));
  // A name that is a term's word whole is the term, as in namedSpans.
  const words = new Set(pages.filter((p) => p.kind === "term").map((p) => p.title.toLowerCase()));
  return pages
    .map((p, i) => ({ p, i, s: scorePage(q, qTokens, p, terms, named) + (things && !words.has(p.title.toLowerCase()) && plainlyNamed(q, p) ? WORTH.thing : 0) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i);
}

/** The pages ranked for a question, best first; none that match nothing. */
export const rankPages = (question: string, pages: readonly AskPage[], terms: CompiledTerms | null): AskPage[] => ranked(question, pages, terms).map((x) => x.p);

/** "A", "A and B", "A, B and C". */
export function listed(words: readonly string[]): string {
  if (words.length <= 1) return words.join("");
  return `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
}

/** The most names a sentence of an answer lists, where what makes or reads a term is asked for. */
const MOST_NAMED = 14;

/**
 * The names of what makes or reads a term, as a sentence holds them: "A, B, C and 61 more" (one more than the most is
 * named too, for "and 1 more" is no shorter).
 * Regression (2026-12-21): "how do I get Fright?" was answered with the names of its 75 makers.
 */
const namesOf = (pages: readonly AskPage[]): string =>
  pages.length <= MOST_NAMED + 1 ? listed(pages.map((p) => p.title)) : `${pages.slice(0, MOST_NAMED).map((p) => p.title).join(", ")} and ${pages.length - MOST_NAMED} more`;

/** The words that ask what a term is and nothing else: "what is", "what does ... do", "how does ... work", "explain". */
const MEANING_WORDS = new Set(
  "what whats s is are was does do did how work works working mean means meaning the a an of explain define definition describe tell me about please can could you exactly in this game term word keyword status mechanic even really actually just".split(" "),
);

/**
 * The term a question asks only the meaning of ("what is Spooked?", "what does Rise do", "how does a cairn work?",
 * "Guard?"), or null: any other word in it asks something more ("what does Loud 2 mean on a card", "how do I get Rise").
 */
export function meaningAsked(question: string, pages: readonly AskPage[], terms: CompiledTerms | null): AskPage | null {
  const best = rankPages(question, pages, terms)[0];
  return best?.kind === "term" && asksOnly(question, best, pages, terms) ? best : null;
}

/** Whether a question says a phrase a player has for a page ("got out"), which names it as a term's own name does. */
const phrased = (q: string, p: AskPage): boolean => (p.asks ?? []).some((w) => w.includes(" ") && whole(w).test(q));

/** What a question says beside a page's name, its forms and a player's words for it. */
function beside(question: string, p: AskPage, pages: readonly AskPage[], terms: CompiledTerms | null): string {
  const q = withoutWorks(question, namedSpans(question, pages, terms));
  return [p.kind === "term" ? whole(p.title) : titleSaid(p), ...(p.kind === "term" ? termFinders(p, terms) : []), ...(p.asks ?? []).map(whole)].reduce((s, re) => s.replace(anyCase(re, "giu"), " "), q);
}
/** The words for winning against a foe. */
const BEATING = /\b(?:beat|beating|kill|killing|defeat|defeating|fight|fighting)\b/giu;
/**
 * Whether a question says little beside a page's name. Of a foe, how it is beaten is what its page says, its health and its
 * moves. Regression (2026-12-22, one game's ask box): "How do I beat the hangman?" was answered with whether the
 * hook beside it must be beaten too, and "how do I beat the yard bull" with when Drag goes away.
 */
const littleBeside = (question: string, p: AskPage, pages: readonly AskPage[], terms: CompiledTerms | null): boolean => {
  const rest = beside(question, p, pages, terms);
  return saysLittle(p.kind === "foe" ? rest.replace(BEATING, " ") : rest);
};
/** Whether a question says a page's name and else only the words that ask what a thing is or does. */
const asksOnly = (question: string, p: AskPage, pages: readonly AskPage[], terms: CompiledTerms | null): boolean =>
  (beside(question, p, pages, terms).toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).every((w) => MEANING_WORDS.has(w));

/** The most lines, and the most words with them, that a term's meaning takes from its page after the short. */
const MOST_LINES = 2;
const MOST_WORDS = 60;
/** The most makers a term's meaning names after it: more than these are its page's to list. */
const FEW_MAKERS = 4;
/** A line that leans on the one before it. */
const LEANS = /^(it|its|they|their|them|that|this|those|these|then|so|such|otherwise|her|his)(?![\p{L}\p{N}])/iu;
/** A word less its ending, so "caged" is said by "cage" and "lands" by "land". */
const stemOf = (w: string): string => w.replace(/(ing|ed|es|s|e)$/u, "");

/**
 * What a term is, in its page's own words: its short, then the page's next lines that say something the short does not
 * (a line that leans on one left out is left out too), within `MOST_LINES` and `MOST_WORDS`.
 */
function meaningOf(p: AskPage): string {
  const short = firstLine(p);
  const stems = (s: string) => tokensOf(s).map(stemOf);
  const said = new Set([...stems(short), ...stems(p.title)]);
  const out = [short];
  let before = true;
  for (const l of p.text.split("\n").map((x) => x.trim())) {
    if (out.length > MOST_LINES) break;
    if (l === "" || l === short || /^(Makes it:|Reads it:|Made by |To \p{L})/u.test(l)) continue;
    const words = stems(l);
    const fresh = words.filter((w) => !said.has(w)).length;
    const takes: boolean = words.length > 0 && fresh * 2 > words.length && (before || !LEANS.test(l)) && [...out, l].join(" ").split(/\s+/u).length <= MOST_WORDS;
    before = takes;
    if (!takes) continue;
    out.push(l);
    for (const w of words) said.add(w);
  }
  return out.join(" ");
}

/** The first sentence-line of a page's text that is not its short again. */
const firstLine = (p: AskPage): string => p.short ?? p.text.split("\n").find((l) => l.trim() !== "")?.trim() ?? p.title;

/** The most words of a foe's page an answer says: three moves, each with its numbers on Hard. */
const MOST_FOE = 110;

/**
 * What an answer says of a foe: its page's lines from the top, each whole, within `MOST_FOE` words: its health, how it
 * picks its next move, and each move.
 * Regression (2026-12-22): "what does the Hook Car do" was answered "Health 25, 28 on Hard."
 */
function foeLines(p: AskPage): string {
  const out: string[] = [];
  for (const l of p.text.split("\n").map((x) => x.trim()).filter((x) => x !== "")) {
    if (out.length > 0 && [...out, l].join(" ").split(/\s+/u).length > MOST_FOE) break;
    out.push(l);
  }
  return out.join("\n");
}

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

/**
 * A question that asks how a term is lost (lose, remove, take away, get rid of, break, strip, clear), or how to take
 * one's term from them ("take a foe's guard").
 */
const LOSING_ASKED =
  /(?<![\p{L}\p{N}])(los(e|es|ing)|lost|remov(e|es|ing)|tak(e|es|ing) away|get(ting)? rid|rid of|break(s|ing)?|strip(s|ping)?|clear(s|ing)?|tak(e|es|ing) (an? |the )?[\p{L}\p{N} ]*?['’]s|tak(e|es|ing) (its|their|his|her))(?![\p{L}\p{N}])/iu;

/** Whether a question asks how a term is lost. */
export const losingAsked = (q: string): boolean => LOSING_ASKED.test(q);

/** The ways a page's "To ..." lines say a term is lost. */
const LOSING_WAYS = new Set(["lose", "remove", "take", "strip", "clear", "break", "spend", "end"]);

/** The word that stands for the term in a sentence the losing patterns read. */
const TERM = "\uE000";
/** A sentence that says the term (or "it", "them", where the sentence before says the term) is lost or spent. */
const LOST = [
  new RegExp(`(?<![\\p{L}\\p{N}])(los(e|es|ing)|lost|spends?|spent|remov(e|es|ing)|strip(s|ping)?|clear(s|ing)?|break(s|ing)?|tak(e|es|ing) away)\\s+((all|of|its|their|your|the|that|this|every|each|an?|\\d+)\\s+){0,3}(${TERM}|them|it)(?![\\p{L}\\p{N}])(?!\\s+in\\s+health)`, "iu"),
  new RegExp(`(?<![\\p{L}\\p{N}])(${TERM}|it|they|them)(['’]s|\\s+(is|are|was|were|gets?))\\s+(all\\s+)?(spent|lost|removed|stripped|cleared|broken|gone)(?![\\p{L}\\p{N}])`, "iu"),
  new RegExp(`(?<![\\p{L}\\p{N}])(${TERM}|it|they)\\s+((never|do not|does not|don['’]t|doesn['’]t)\\s+)?wears?\\s+off(?![\\p{L}\\p{N}])`, "iu"),
];

/**
 * Of a text, the sentences that say a term is lost or spent, each with the sentence before it where it says the term
 * only as "it" or "them" ("Hit the front foe once for twice its Cracks. It loses them all."); `foe` is whether the
 * clause that says so names a foe (or, through "it", the sentence before does).
 */
function lostSentences(text: string, finders: readonly RegExp[]): { readonly said: string; readonly foe: boolean }[] {
  const sentences = text.match(/[^.!?]+[.!?]*/gu)?.map((s) => s.trim()).filter((s) => s !== "") ?? [];
  const says = (s: string) => finders.some((re) => anyCase(re, "iu").test(s));
  return sentences.flatMap((s, i) => {
    const clause = finders
      .reduce((m, re) => m.replace(anyCase(re, "giu"), TERM), s)
      .split(/,\s+and\s+|,\s+but\s+|;\s+/u)
      .find((c) => LOST.some((re) => re.test(c)));
    if (clause === undefined) return [];
    if (says(s)) return [{ said: s, foe: FOE_SAID.test(clause) }];
    // "It loses them all" is the term's only where the sentence before says the term.
    const before = sentences[i - 1];
    if (before === undefined || !says(before)) return [];
    return [{ said: `${before} ${s}`, foe: FOE_SAID.test(clause) || FOE_SAID.test(before) }];
  });
}

/** The most things a losing answer quotes. */
const MOST_LOST = 3;

/**
 * How a term is lost, from the page's own sentences and its readers' (each reader's first line, its name before it):
 * where the question names a foe, only those whose clause names one when any does (a foe's term is not lost by a
 * sentence that spends your own), else those that name a foe first. Empty where nothing says it.
 * Regression (shell-mend verify, round 1): "how do I take a foe's guard" also quoted Counterweight, whose "that Guard is
 * spent" spends the player's own Guard.
 */
function losingLines(q: string, p: AskPage, readers: readonly AskPage[], terms: CompiledTerms | null): { readonly own: string[]; readonly by: { readonly page: AskPage; readonly said: string }[] } {
  const finders = termFinders(p, terms);
  const foe = FOE_SAID.test(q);
  const shown = firstLine(p);
  const own = p.text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && !/^(Makes|Reads) it:/u.test(l) && (!/^To \p{L}/u.test(l) || LOSING_WAYS.has(lineWay(l).way)))
    .flatMap((l) => (/^To \p{L}/u.test(l) ? [l] : lostSentences(l, finders).map((x) => x.said)))
    .filter((s, i, all) => !shown.includes(s) && all.indexOf(s) === i);
  const all = readers.flatMap((r) => {
    const line = r.text.split("\n").find((l) => l.trim() !== "")?.trim() ?? "";
    const body = line.replace(new RegExp(`^${escape(r.title)}(\\s*\\([^)]*\\))?\\+?:\\s*`, "u"), "");
    const said = lostSentences(body, finders);
    const best = said.find((x) => x.foe === foe) ?? said[0];
    return best === undefined ? [] : [{ page: r, said: best.said, foe: best.foe }];
  });
  const by = (foe && all.some((x) => x.foe) ? all.filter((x) => x.foe) : all).sort((a, b) => Number(b.foe === foe) - Number(a.foe === foe)).slice(0, MOST_LOST);
  return { own, by: by.map(({ page, said }) => ({ page, said })) };
}

/** The fewest letters a name is looked for by as it is typed, and the most pages listed then. */
const LEAST_TYPED = 2;
const MOST_TYPED = 8;

/**
 * The pages by what is typed so far: a title that is it, one that begins with it, one with a word that does, then those a
 * player has such a word for, or for what one gets there. A rule named as a word of the game is gives way to the word's page.
 */
export function pagesTyped(typed: string, pages: readonly AskPage[]): AskPage[] {
  const bare = (s: string): string => s.trim().toLowerCase().replace(/^the\s+/u, "");
  const q = bare(typed);
  if ([...q].length < LEAST_TYPED) return [];
  const inWord = new RegExp(`(?<![\\p{L}\\p{N}])${escape(q)}`, "u");
  const rank = (p: AskPage): number => {
    const t = bare(p.title);
    if (t === q) return 0;
    if (t.startsWith(q)) return 1;
    if (inWord.test(t)) return 2;
    return [...(p.asks ?? []), ...(p.gets ?? [])].some((a) => bare(a).startsWith(q)) ? 3 : 4;
  };
  const words = new Set(pages.filter((p) => p.kind === "term").map((p) => bare(p.title)));
  return pages
    .filter((p) => p.kind !== "rule" || !words.has(bare(p.title)))
    .map((p, i) => ({ p, i, at: rank(p) }))
    .filter((x) => x.at < 4)
    .sort((a, b) => a.at - b.at || a.i - b.i)
    .slice(0, MOST_TYPED)
    .map((x) => x.p);
}

/** What a page says in a line beside its name: a word's short, else its first line without the name it opens with. */
export const lineBeside = (p: AskPage): string => firstLine(p).replace(new RegExp(`^${escape(p.title)}(?=[\\s:(])[\\s:]*`, "u"), "");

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
 * A rule named as a word of the game is gives way to the word's page, which links the rule: two links of one name said
 * nothing of which is which ("Panic" beside "panic").
 */
export function answerLinks(answer: Answer, pages: readonly AskPage[], terms: CompiledTerms | null, title?: string): string[] {
  const byId = new Map(pages.map((p) => [p.id, p]));
  const links = [...new Set([...answer.pages, ...pagesNamed(answer.answer, pages, terms, title)])].map((id) => byId.get(id)).filter((p) => p !== undefined);
  const named = new Set(links.filter((p) => p.kind === "term").map((p) => p.title.toLowerCase()));
  return links.filter((p) => p.kind !== "rule" || !named.has(p.title.toLowerCase())).map((p) => p.id).slice(0, MOST_LINKS);
}

/**
 * The foes a question names, by their names or a player's words for them, in the pages' order. A name inside a longer one
 * it says is not said: "the tax clerk" is not the Clerk.
 */
function foesAsked<P extends AskPage>(q: string, pages: readonly P[]): P[] {
  const said = pages
    .filter((p) => p.kind === "foe")
    .map((p) => ({ p, at: [titleSaid(p), ...(p.asks ?? []).map(whole)].flatMap((re) => [...q.matchAll(anyCase(re, "giu"))].map((m): Span => ({ start: m.index, end: m.index + m[0].length }))) }));
  const inside = (s: Span): boolean => said.some((x) => x.at.some((o) => o.start <= s.start && s.end <= o.end && o.end - o.start > s.end - s.start));
  // A page's own name and a player's word inside it are one saying: the longer stands.
  return said.filter((x) => x.at.some((s) => !inside(s))).map((x) => x.p);
}

/** The least letters of a word of a foe's name that stands for it by itself. */
const LEAST_NICK = 4;
const nicked = new WeakMap<readonly AskPage[], readonly AskPage[]>();
/**
 * The pages, each foe's with the words of its name that no other page's name says: "the colonel" for a Colonel Grimshaw.
 * A word of the game's own, or one a player has for another page, stays that page's.
 */
function withNicks<P extends AskPage>(pages: readonly P[], terms: CompiledTerms | null): readonly P[] {
  const had = nicked.get(pages);
  if (had !== undefined) return had as readonly P[];
  const wordsOf = (t: string): string[] => t.toLowerCase().match(/\p{L}+/gu) ?? [];
  const saidBy = new Map<string, Set<string>>();
  for (const p of pages) for (const t of [p.title, ...(p.asks ?? [])]) for (const w of wordsOf(t)) saidBy.set(w, (saidBy.get(w) ?? new Set()).add(p.title));
  const ofATerm = (w: string): boolean => (terms?.terms ?? []).some((t) => t.matchers.some((m) => anyCase(m, "iu").test(w)));
  const out = pages.map((p): P => {
    const own = p.kind !== "foe" ? [] : wordsOf(p.title);
    const nicks = own.length < 2 ? [] : own.filter((w) => w.length >= LEAST_NICK && !STOP.has(w) && saidBy.get(w)!.size === 1 && !ofATerm(w));
    return nicks.length === 0 ? p : { ...p, asks: [...(p.asks ?? []), ...nicks] };
  });
  nicked.set(pages, out);
  return out;
}

/**
 * The one foe a question names and asks a figure of that its page opens with ("Health 18."), or null: the figure's word
 * names a term's page too, which says what health is and not how much it has. Of several pages of one name it is the first.
 */
function figureAsked(q: string, foes: readonly AskPage[]): AskPage | null {
  const [foe] = foes;
  if (foe === undefined || foes.some((p) => p.title !== foe.title)) return null;
  const figure = /^\p{L}+(?= \d)/u.exec(firstLine(foe))?.[0];
  return figure !== undefined && whole(figure).test(q) ? foe : null;
}

/** The most pages of the road an answer lists. */
const MOST_ROAD = 8;
/** A word less its ending, a plural's first: "fittings" and "fitting" are one. */
const rootOf = (w: string): string => stemOf(w.replace(/s$/u, ""));
/** The words that ask what a thing is. */
const WHAT_IT_IS = /(?<![\p{L}\p{N}])(what|whats|means?|meaning|explain|define|definition|describe|works?|working)(?![\p{L}\p{N}])/iu;

/**
 * The pages of what stands on the road where one gets what a question asks for (`AskPage.gets`), those of the `act` it is
 * asked in first: "heal", "where can I remove a card". One that says more asks something else ("does a rare card cost
 * more"), and so does one of what the word means ("what is a fitting").
 * Regression (2026-12-24): "heal", asked with a milk bar ahead on the map that heals, was answered with the station
 * alone; and "upgrade a card" with one event of an act gone by, in place of what an upgrade is.
 */
function roadAsked<P extends AskPage>(q: string, pages: readonly P[], terms: CompiledTerms | null, act: number): readonly P[] {
  const words = q.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const said = new Set(words.map(rootOf));
  const got = new Set<string>();
  const there = pages.filter((p) => {
    const ways = (p.gets ?? []).map((g) => tokensOf(g).map(rootOf)).filter((g) => g.length > 0 && g.every((w) => said.has(w)));
    for (const w of ways.flat()) got.add(w);
    return ways.length > 0;
  });
  if (there.length === 0) return [];
  const rest = words.filter((w) => !got.has(rootOf(w)));
  if (!saysLittle(rest.join(" ")) || namedSpans(q, pages, terms).length > 0) return [];
  if (WHAT_IT_IS.test(q) && meaningAsked(q, pages, terms) !== null) return [];
  return [...there.filter((p) => p.act === act), ...there.filter((p) => p.act !== act)].slice(0, MOST_ROAD);
}

/** Whether a question says a word a player has for a page. */
const callsBy = (q: string, p: AskPage): boolean => (p.asks ?? []).some((w) => whole(w).test(q));
/**
 * Whether a question says a page's name and little beside it, and no open page's that is as long. A player's word for a
 * page is a name too, but for what stands on the road: a choice there may be any word ("Sell").
 */
const callsHeld = (q: string, p: AskPage, open: readonly AskPage[], terms: CompiledTerms | null): boolean =>
  (saysTitle(q, p) || (!onRoad(p) && callsBy(q, p))) && littleBeside(q, p, open, terms) && !open.some((o) => saysTitle(q, o) && bareName(o).length >= bareName(p).length);

/** What is said of a page the file holds back: where it waits, and no more. */
const heldAnswer = (p: LaterPage): Answer => ({
  answer: p.title.endsWith(`Act ${p.act}`) ? `The page opens when you get to Act ${p.act}.` : `${p.title} waits in Act ${p.act}. The page opens when you get there.`,
  pages: [], named: true, held: p.id,
});

/** The most pages a guess links. */
const MOST_GUESSED = 3;

/**
 * What the wiki says to a question, with no model: its best page's words and the pages they rest on, and under them what
 * stands on the road and gives what it asks for (`roadAsked`; `act`: the one the player's run stands in).
 */
export function answerLocal(q: string, file: AskFile | null, terms: CompiledTerms | null, termsGiven?: GameTerms, act = 1): Answer {
  const given = file?.pages ?? (termsGiven === undefined ? [] : termPages(termsGiven));
  const said = answerWords(q, given, file?.later ?? [], terms);
  const road = roadAsked(q, given, terms, act).map((p) => p.id).filter((id) => !said.pages.includes(id));
  if (road.length === 0) return said;
  return said.named === true || said.fits !== undefined ? { ...said, road } : { answer: "You can get that at these stops.", pages: [], named: true, road };
}

/**
 * The words that answer a question. One that names no open page and one held back is told where that one waits, and no
 * more: Panel.tsx has the press that opens it.
 * Regression (2026-12-22): "how much HP does Alderman Ashworth have" was told what HP is, and "what does the drowned
 * miner do" what the Miner does.
 */
function answerWords(q: string, given: readonly AskPage[], later: readonly LaterPage[], terms: CompiledTerms | null): Answer {
  const own = questionChosen(q, given) ?? (meaningAsked(q, given, terms) === null ? questionAsked(q, given, terms) : null);
  if (own !== null) return { answer: own.question.a, pages: [own.page], asked: own.question.q, named: true };
  const pages = withNicks(given, terms);
  const held = later.filter((p) => p.unsaid !== true);
  // Regression (2026-12-24): "the auction", which waits in Act 3 as a foe may, was told that the rules say nothing on it,
  // and "hello again", another, what a repeat is.
  const called = held.find((p) => callsHeld(q, p, given, terms));
  if (called !== undefined) return heldAnswer(called);
  const foes = foesAsked(q, [...pages, ...held]);
  const waits = held.find((p) => foes.includes(p));
  const figure = figureAsked(q, foes);
  const near = ranked(q, pages, terms).filter(({ p }) => p.kind !== "foe" || waits === undefined || foes.includes(p));
  const best = near[0];
  const page = figure ?? (best !== undefined && best.s >= WORTH.asked ? best.p : null);
  // One of the game's own questions, where this asks more than what a page is and of no one the file holds back.
  const fits = figure !== null || waits !== undefined || (page !== null && asksOnly(q, page, pages, terms)) ? [] : questionsFitting(q, given, terms, page === null ? "nothing" : phrased(q, page) || littleBeside(q, page, pages, terms) ? "pageAlone" : "page");
  if (fits.length > 0) return { answer: fits[0]!.question.a, pages: [...new Set(fits.map((x) => x.page))], fits, ...(page === null ? {} : { named: true }) };
  if (page !== null && page !== waits) {
    const said = answerOf(q, page, pages, terms);
    // The word of the rules it asks that thing about, in a line under the thing's own.
    const about = near[0]?.p === page && best!.s >= WORTH.thing ? near.find((x) => x.p.kind === "term" && x.s >= WORTH.term)?.p : undefined;
    if (about === undefined) return { ...said, named: true };
    return { answer: `${said.answer}\n${firstLine(about).startsWith(about.title) ? "" : `${about.title}: `}${firstLine(about)}`, pages: [...new Set([page.id, about.id, ...said.pages])].slice(0, MOST_LINKS), named: true };
  }
  if (waits !== undefined) return heldAnswer(waits);
  // Who stands there, or what one gets there, where nothing open is or gives it.
  const there = held.find((p) => callsBy(q, p) && littleBeside(q, p, pages, terms)) ?? (roadAsked(q, pages, terms, 0).length === 0 ? roadAsked(q, held, terms, 0)[0] : undefined);
  if (there !== undefined) return heldAnswer(there);
  if (best === undefined) return { answer: "The rules say nothing on that. Try a word from a card.", pages: [] };
  // Regression (2026-12-22, 199 questions in players' words, three games): of 15 answered from a page that only shares
  // words with them, 2 were answered right and the rest told something else as the answer ("how do I win" with what the
  // end of a turn does).
  const line = best.p.kind === "foe" ? foeLines(best.p) : firstLine(best.p);
  return { answer: `The rules don't say that in so many words. The nearest is ${line.startsWith(best.p.title) ? "" : `${best.p.title}: `}${line}`, pages: near.slice(0, MOST_GUESSED).map((x) => x.p.id) };
}

/** What a page of the wiki says to a question. */
function answerOf(q: string, best: AskPage, pages: readonly AskPage[], terms: CompiledTerms | null): Answer {
  const byId = new Map(pages.map((p) => [p.id, p]));
  if (best.kind === "term") {
    const things = (ids: readonly string[] | undefined) => (ids ?? []).map((id) => byId.get(id)).filter((p): p is AskPage => p !== undefined && (p.kind === "card" || p.kind === "trophy"));
    const makers = things(best.makes);
    // What it is, where the question asks only that: the page's own words, all that was asked (Panel.tsx asks no model).
    // Regression (2026-12-21, two games' 84 terms, claude-haiku-4-5): the model's answer took the place of the page's and
    // now and then had lost the meaning ("What is Loud?": "A quiet card frightens nothing.") or told it wrong ("Spooked is
    // a thing you can be.").
    if (meaningAsked(q, pages, terms) !== null) {
      const made = makers.length === 0 || makers.length > FEW_MAKERS ? "" : ` ${howLine("how", best) ?? `Made by ${namesOf(makers)}.`}`;
      const links = [best.id, ...makers.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
      return { answer: `${meaningOf(best)}${made}`, pages: links.slice(0, MOST_LINKS), term: best.title };
    }
    // The question's own words: a word inside a thing's name it says ("Break Guard", "Get Behind the Wall") asks nothing.
    const asked = namedSpans(q, pages, terms).reduceRight((s, n) => `${s.slice(0, n.start)}${" ".repeat(n.end - n.start)}${s.slice(n.end)}`, q);
    // How it is lost, where the question asks that: the page's own sentence and its readers' that say it is lost or
    // spent, else the page's words alone.
    // Regression (shell-mend, 2026-12-20): "how do I take a foe's guard", "how do I make a foe lose guard" and "how do
    // I get rid of cracks" were answered with the cards that make the term.
    if (losingAsked(asked)) {
      const lost = losingLines(asked, best, things(best.reads), terms);
      const said = [...lost.own, ...lost.by.map((x) => `${x.page.title}: ${x.said}`)];
      const links = [best.id, ...lost.by.map((x) => x.page.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
      return { answer: [firstLine(best), ...said].join(" "), pages: links.slice(0, MOST_LINKS) };
    }
    const how = howLine(asked, best);
    // What reads it, where the question asks that (and not how to come by it): its readers, first in its links.
    // Regression (shell-wiki verify, round 2): "what reads cracks" was answered with the cards that make Cracks.
    if (readsAsked(asked) && how === null) {
      const readers = things(best.reads);
      const read = readers.length === 0 ? "" : ` Read by ${namesOf(readers)}.`;
      const links = [best.id, ...readers.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
      return { answer: `${firstLine(best)}${read}`, pages: links.slice(0, MOST_LINKS) };
    }
    // How to make it: the page's own line for what the question asks ("To give a foe Cracks, ..."), else its makers.
    const made = how !== null ? ` ${how}` : makers.length === 0 ? "" : ` Made by ${namesOf(makers)}.`;
    // The makers the answer names first, then the rest, then what the page rests on.
    const named = how === null ? makers : [...makers.filter((p) => how.includes(p.title)), ...makers.filter((p) => !how.includes(p.title))];
    const links = [best.id, ...named.map((p) => p.id), ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
    return { answer: `${firstLine(best)}${made}`, pages: links.slice(0, MOST_LINKS) };
  }
  const links = [best.id, ...best.links].filter((id, i, all) => all.indexOf(id) === i && byId.has(id));
  return { answer: best.kind === "foe" || onRoad(best) ? foeLines(best) : firstLine(best), pages: links.slice(0, MOST_LINKS) };
}
