// Keywords on a card face, defined in the wiki's own words. The words a card
// face marks are the terms the bible's numbered rules set in bold
// (`packages/wiki/data/rules.json`, spotted by `findTerms`); each quotes the
// player's text of its defining rule (content-noir's wiki data, which the wiki
// prints) and links to its entry in the wiki's glossary, so a tooltip says what
// the wiki says and cannot drift.
//
// Three words a card prints are not bold in the rules but have one rule that
// says what they mean, which the wiki prints on its rule pages: the card types
// (rule 4), Habit (rule 5) and "Spent:" (rule 10). The words and what each says are keyword-rows.ts's.

import type { Term } from "../../../../../wiki/src/terms.ts";
import { findTerms, slugOf } from "../../../../../wiki/src/terms.ts";
import { KEYWORDS } from "./keyword-rows.ts";

/** One defined word: its name, the rules that define it, what a tooltip says of it, and its wiki page. */
export type Keyword = {
  readonly name: string;
  readonly rules: readonly number[];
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

/** The rows as the wiki's matcher reads terms, bold words and extra ones apart. */
const asTerm = (k: (typeof KEYWORDS)[number]): Term => ({ slug: "", name: k.name, bold: k.name, kind: "keyword", definedBy: k.rules, usedBy: [], forms: k.forms.map(([source, flags]) => new RegExp(source, flags)) });
const keywordOf = new Map<Term, Keyword>(KEYWORDS.map((k) => [asTerm(k), k]));
const terms = [...keywordOf.keys()].filter((t) => !(keywordOf.get(t) as (typeof KEYWORDS)[number]).extra);
const extras = [...keywordOf.keys()].filter((t) => !terms.includes(t));

/** The defined words in `text`, leftmost first, never overlapping. */
export function keywordsIn(text: string): KeywordHit[] {
  const hits = findTerms(terms, text);
  for (const x of findTerms(extras, text)) if (!hits.some((h) => x.start < h.end && h.start < x.end)) hits.push(x);
  return hits.map((h) => ({ start: h.start, end: h.end, keyword: keywordOf.get(h.term)! })).sort((a, b) => a.start - b.start);
}

/** A keyword by name ("Hunch", "Floor", "Drink", "Habit"), for labels outside card text. */
export function keyword(name: string): Keyword | null {
  return KEYWORDS.find((k) => k.extra && k.name === name) ?? KEYWORDS.find((k) => k.name === name) ?? null;
}

/** Every distinct keyword in `text`, in order of first use. */
export function keywordList(text: string): Keyword[] {
  const out: Keyword[] = [];
  for (const h of keywordsIn(text)) if (!out.includes(h.keyword)) out.push(h.keyword);
  return out;
}

/** A wiki page's slug for a content id or name, as the wiki makes it. */
export const wikiSlug = slugOf;
