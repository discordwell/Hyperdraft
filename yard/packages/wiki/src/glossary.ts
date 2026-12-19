// The glossary's terms, as any YARD game's content gives them (@yard/core
// WikiTerm), made ready to spot in text. Nothing here names a game's word: a
// term the content adds is found and linked everywhere with no change here.

import type { CanonicalId, WikiTerm } from "@yard/core";
import { CANONICAL } from "@yard/core";
import type { Hit } from "./match.ts";
import { findHits, formMatchers } from "./match.ts";

export { slugOf } from "./match.ts";

export type Term = WikiTerm & {
  /** The genre behaviour it maps onto, as players know it, or null: the game's own. */
  readonly familiar: { readonly id: CanonicalId; readonly name: string; readonly line: string } | null;
  readonly matchers: readonly RegExp[];
};

export type TermHit = Hit<Term>;

/**
 * A term ready to find. With the game's `title`, each matcher first takes the title whole, as written, so a form never
 * matches a word inside it: "Her Mark" names the game, and its "Mark" is no term's (findTerms drops the title's own
 * matches).
 */
export function compileTerm(t: WikiTerm, title?: string): Term {
  const familiar = t.canonical === undefined ? null : { id: t.canonical, ...CANONICAL[t.canonical] };
  return { ...t, familiar, matchers: formMatchers(t.forms ?? [t.name], title) };
}

export function compileTerms(terms: readonly WikiTerm[], title?: string): Term[] {
  const ids = new Set<string>();
  for (const t of terms) {
    if (ids.has(t.id)) throw new Error(`two glossary terms have the id ${t.id}`);
    ids.add(t.id);
  }
  return terms.map((t) => compileTerm(t, title));
}

/** Every use of any term in `text`, leftmost first, the longest on a tie, never overlapping (match.ts). */
export function findTerms(terms: readonly Term[], text: string): TermHit[] {
  return findHits(terms, text);
}

/** The distinct terms `texts` use, in order of first use. */
export function termsIn(terms: readonly Term[], ...texts: readonly string[]): Term[] {
  const out: Term[] = [];
  for (const t of texts) for (const h of findTerms(terms, t)) if (!out.includes(h.term)) out.push(h.term);
  return out;
}

/** A term's anchor on the glossary page. */
export function termAnchor(t: { readonly id: string }): string {
  return `t-${t.id}`;
}

export const GLOSSARY_PAGE = "glossary.html";

export function termPath(t: { readonly id: string }): string {
  return `${GLOSSARY_PAGE}#${termAnchor(t)}`;
}

export function familiarLine(t: Term): string {
  return t.familiar === null ? "" : `Familiar as ${t.familiar.name}: ${t.familiar.line}.`;
}
