// A word of a game's glossary (glossary.ts) as the wiki links it, and where a text uses one.

import { placesOf } from "./match.ts";

export type Term = {
  readonly slug: string;
  /** As the glossary shows it: "Fill", "Drink", "Fence". */
  readonly name: string;
  /** As the rules bold it: "Fill N", "the Fence". */
  readonly bold: string;
  readonly kind: "status" | "keyword";
  /** Rules that bold it. */
  readonly definedBy: readonly number[];
  /** Other rules that use it. */
  readonly usedBy: readonly number[];
  /** The words that count as this term in text. */
  readonly forms: readonly RegExp[];
};

export function slugOf(s: string): string {
  return s
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function mentions(term: Term, text: string): boolean {
  return term.forms.some((re) => {
    re.lastIndex = 0;
    return re.test(text.replace(/\*\*/g, ""));
  });
}

export type TermHit = { readonly start: number; readonly end: number; readonly term: Term };

/** Non-overlapping uses of any term in `text`, leftmost first, the longest on a tie. */
export function findTerms(terms: readonly Term[], text: string): TermHit[] {
  const hits: TermHit[] = [];
  for (const term of terms) {
    for (const re of term.forms) for (const m of placesOf(re, text)) hits.push({ start: m.index, end: m.index + m[0].length, term });
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const out: TermHit[] = [];
  let until = 0;
  for (const h of hits) {
    if (h.start < until) continue;
    out.push(h);
    until = h.end;
  }
  return out;
}
