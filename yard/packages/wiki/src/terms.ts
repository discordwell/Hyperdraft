// Glossary terms: every word the bible's rules set in bold ("**Exhaust:**",
// "**Fill N**"). The rule that bolds a term defines it; every other rule whose
// text uses it is listed with it. Statuses (rule 78) get status pages, the
// rest keyword pages. A term's forms say how it is spotted in card and rule
// text, so pages can link the words a card prints.

import { STATUSES, statusName } from "@yard/core";
import type { Rule, RuleBook } from "./rules.ts";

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

/**
 * Extra forms where the plain bold word would miss a use. Matching config, not
 * rules text: "Drunk" is what Drink adds (rule 80); "scry" is the verb
 * relics print ("Whenever you scry"); "sours" is also "soured".
 */
const EXTRA_FORMS: Readonly<Record<string, readonly string[]>> = {
  Drink: ["Drunk"],
  Scry: ["scry", "scries", "scried"],
  sours: ["sour", "soured", "souring"],
  vanishes: ["vanish"],
  Paired: ["Pair", "pairs?"],
  Exhaust: ["Exhausted", "Exhausts"],
  flag: ["flags"],
  rival: ["rivals", "rival's"],
  "optional step": ["optional steps"],
  Rewrite: ["Rewrites", "Rewritten"],
  "split lead": ["split leads"],
  // The bill's words as rules and texts say them (2026-12-03).
  Bill: ["bill", "bills"],
  Blurred: ["Blur", "Blurs"],
  misses: ["miss", "missed"],
  // Encounter v2's words as the rules say them (2026-12-04); "walk the beat" (rule 111) is the street, not a beat.
  Waves: ["waves?"],
  Beats: ["(?<!walk(?:ing)? the )beats?"],
  Bystanders: ["bystanders?"],
};

function displayName(bold: string): string {
  const name = bold.replace(/ N$/, "").replace(/^the /, "");
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function slugOf(s: string): string {
  return s
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function formsOf(bold: string): RegExp[] {
  const base = bold.replace(/ N$/, "").replace(/^the /, "");
  const words = [base, ...(EXTRA_FORMS[base] ?? EXTRA_FORMS[bold] ?? [])];
  const lower = base === base.toLowerCase();
  return words.map((w) => new RegExp(`(?<![\\w-])${w.includes("?") ? w : escapeRe(w)}(?![\\w-])`, lower ? "gi" : "g"));
}

export function mentions(term: Term, text: string): boolean {
  return term.forms.some((re) => {
    re.lastIndex = 0;
    return re.test(text.replace(/\*\*/g, ""));
  });
}

export function buildTerms(book: RuleBook): Term[] {
  const statusNames = new Set(STATUSES.map(statusName));
  const bolds: string[] = [];
  for (const r of book.rules) for (const t of r.terms) if (!bolds.includes(t)) bolds.push(t);
  const terms = bolds.map((bold): Term => {
    const definedBy = book.rules.filter((r) => r.terms.includes(bold)).map((r) => r.n);
    const draft: Term = {
      slug: slugOf(displayName(bold)),
      name: displayName(bold),
      bold,
      kind: statusNames.has(bold) ? "status" : "keyword",
      definedBy,
      usedBy: [],
      forms: formsOf(bold),
    };
    const usedBy = book.rules.filter((r: Rule) => !definedBy.includes(r.n) && mentions(draft, r.text)).map((r) => r.n);
    return { ...draft, usedBy };
  });
  return terms.sort((a, b) => a.name.localeCompare(b.name));
}

export type TermHit = { readonly start: number; readonly end: number; readonly term: Term };

/** Non-overlapping uses of any term in `text`, leftmost first, the longest on a tie. */
export function findTerms(terms: readonly Term[], text: string): TermHit[] {
  const hits: TermHit[] = [];
  for (const term of terms) {
    for (const re of term.forms) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) hits.push({ start: m.index, end: m.index + m[0].length, term });
    }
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
