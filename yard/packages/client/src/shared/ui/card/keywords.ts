// Keywords on a card face, defined in the wiki's own words. The words a card
// face marks are the terms the bible's numbered rules set in bold
// (`packages/wiki/data/rules.json`, spotted by `findTerms`); each quotes the
// player's text of its defining rule (content-noir's wiki data, which the wiki
// prints) and links to its entry in the wiki's glossary, so a tooltip says what
// the wiki says and cannot drift.
//
// Three words a card prints are not bold in the rules but have one rule that
// says what they mean, which the wiki prints on its rule pages: the card types
// (rule 4), Habit (rule 5) and "Spent:" (rule 10).

import type { Term } from "../../../../../wiki/src/terms.ts";
import { buildTerms, findTerms, slugOf } from "../../../../../wiki/src/terms.ts";
import type { RuleBook } from "../../../../../wiki/src/rules.ts";
import book from "../../../../../wiki/data/rules.json" with { type: "json" };
import { wiki } from "@yard/content-noir";
import { compileTerms, findTerms as findGlossary, termPath } from "../../../../../wiki/src/glossary.ts";

const RULES = book as RuleBook;

/** One defined word: its name, the rule sentences that define it, what a tooltip says of it, and its wiki page. */
export type Keyword = {
  readonly name: string;
  readonly rules: readonly { readonly n: number; readonly text: string }[];
  /**
   * What the word means, in the glossary's one sentence (the wiki's own hover), else its rule's text. Every tooltip says
   * this, never the numbered rules: the words build's cold look (2026-12-09) read the rules in tooltips as a rules
   * lawyer's notes ("(rule 21)" in Fill's, "Both cards included" in Hunch's). The wiki keeps the rules in full.
   */
  readonly short: string;
  /** Relative to the wiki's index. */
  readonly page: string;
};

export type KeywordHit = { readonly start: number; readonly end: number; readonly keyword: Keyword };

/** A rule's text without the bible's Markdown emphasis. */
function plain(text: string): string {
  return text.replace(/\*\*/g, "").replace(/(^|[^\w])\*([^*]+)\*/g, "$1$2");
}

/** A rule as the player reads it. */
function ruleText(n: number): { readonly n: number; readonly text: string } {
  const r = RULES.rules.find((x) => x.n === n);
  return { n, text: plain(wiki.rules[n] ?? r?.text ?? "") };
}

/** A numbered rule's place in the wiki, relative to the wiki's index: its section's page, at the rule. */
export function rulePage(n: number): string {
  const r = RULES.rules.find((x) => x.n === n);
  const s = RULES.sections.find((x) => x.id === r?.section);
  return `rules/${slugOf((s === undefined ? undefined : wiki.sectionTitles[s.id]) ?? s?.title ?? "")}.html#rule-${n}`;
}

const glossary = compileTerms(wiki.terms);

/** A word's entry in the wiki's glossary, or null when it has none. */
function entryOf(name: string) {
  return (findGlossary(glossary, name)[0] ?? findGlossary(glossary, name.toLowerCase())[0])?.term ?? null;
}

/** A word's entry in the wiki's glossary, or its defining rule's place when the glossary has none. */
function pageOf(name: string, rule: number): string {
  const term = entryOf(name);
  return term === null ? rulePage(rule) : termPath(term);
}

/** The glossary's sentence for a word, else its rules' text. */
function shortOf(name: string, rules: readonly { readonly text: string }[]): string {
  return entryOf(name)?.short ?? rules.map((r) => r.text).join(" ");
}

const terms: readonly Term[] = buildTerms(RULES);

const keywordOf = new Map<Term, Keyword>(
  terms.map((t) => {
    const rules = t.definedBy.map(ruleText);
    return [t, { name: t.name, rules, short: shortOf(t.name, rules), page: pageOf(t.name, t.definedBy[0] ?? 1) }];
  }),
);

/** Words with one defining rule that the bible does not set in bold. */
const EXTRA: readonly { readonly name: string; readonly rule: number; readonly re: RegExp }[] = [
  { name: "Habit", rule: 5, re: /(?<![\w-])Habits?(?![\w-])/g },
  { name: "Spent", rule: 10, re: /(?<![\w-])Spent:/g },
  { name: "Attack", rule: 4, re: /(?<![\w-])Attacks?(?![\w-])/g },
  { name: "Skill", rule: 4, re: /(?<![\w-])Skills?(?![\w-])/g },
];

const extraKeyword = new Map<string, Keyword>(
  EXTRA.map((x) => {
    const rules = [ruleText(x.rule)];
    return [x.name, { name: x.name, rules, short: shortOf(x.name === "Spent" ? "Spent:" : x.name, rules), page: pageOf(x.name, x.rule) }];
  }),
);

/** The defined words in `text`, leftmost first, never overlapping. */
export function keywordsIn(text: string): KeywordHit[] {
  const hits: KeywordHit[] = findTerms(terms, text).map((h) => ({ start: h.start, end: h.end, keyword: keywordOf.get(h.term)! }));
  for (const x of EXTRA) {
    x.re.lastIndex = 0;
    for (const m of text.matchAll(x.re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (hits.some((h) => start < h.end && h.start < end)) continue;
      hits.push({ start, end, keyword: extraKeyword.get(x.name)! });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/** A keyword by name ("Hunch", "Floor", "Drink", "Habit"), for labels outside card text. */
export function keyword(name: string): Keyword | null {
  const extra = extraKeyword.get(name);
  if (extra !== undefined) return extra;
  for (const [t, k] of keywordOf) if (t.name === name) return k;
  return null;
}

/** Every distinct keyword in `text`, in order of first use. */
export function keywordList(text: string): Keyword[] {
  const out: Keyword[] = [];
  for (const h of keywordsIn(text)) if (!out.includes(h.keyword)) out.push(h.keyword);
  return out;
}

/** A wiki page's slug for a content id or name, as the wiki makes it. */
export const wikiSlug = slugOf;
