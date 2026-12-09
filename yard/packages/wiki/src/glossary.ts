// The glossary's terms, as any YARD game's content gives them (@yard/core
// WikiTerm), made ready to spot in text. Nothing here names a game's word: a
// term the content adds is found and linked everywhere with no change here.

import type { CanonicalId, WikiTerm } from "@yard/core";
import { CANONICAL } from "@yard/core";

export type Term = WikiTerm & {
  /** The genre behaviour it maps onto, as players know it, or null: the game's own. */
  readonly familiar: { readonly id: CanonicalId; readonly name: string; readonly line: string } | null;
  readonly matchers: readonly RegExp[];
};

export type TermHit = { readonly start: number; readonly end: number; readonly term: Term };

export function slugOf(s: string): string {
  return s
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const escapeRe = (s: string) => s.replace(/[.*+^${}()|[\]\\]/g, "\\$&");
const escapeAll = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A form holding a group or a lookbehind is a pattern already; any other form is a word, where `?` keeps its meaning. */
const isPattern = (form: string) => /[()[\]|]/.test(form);

/** A form as a pattern: upper case first letter matches only so, lower case matches either case of it. */
function formSource(form: string): string {
  const src = isPattern(form) ? form : escapeRe(form);
  const first = form.charAt(0);
  if (isPattern(form) || first.toLowerCase() !== first || first.toUpperCase() === first) return src;
  return `[${first}${first.toUpperCase()}]${src.slice(1)}`;
}

/**
 * A term ready to find. With the game's `title`, each matcher first takes the title whole, as written, so a form never
 * matches a word inside it: "Her Mark" names the game, and its "Mark" is no term's (findTerms drops the title's own
 * matches).
 */
export function compileTerm(t: WikiTerm, title?: string): Term {
  const forms = t.forms ?? [t.name];
  const own = title === undefined ? "" : `(?<own>${escapeAll(title)})|`;
  const matchers = forms.map((f) => new RegExp(`${own}(?<![\\w-])${formSource(f)}(?![\\w-])`, "g"));
  const familiar = t.canonical === undefined ? null : { id: t.canonical, ...CANONICAL[t.canonical] };
  return { ...t, familiar, matchers };
}

export function compileTerms(terms: readonly WikiTerm[], title?: string): Term[] {
  const ids = new Set<string>();
  for (const t of terms) {
    if (ids.has(t.id)) throw new Error(`two glossary terms have the id ${t.id}`);
    ids.add(t.id);
  }
  return terms.map((t) => compileTerm(t, title));
}

/** Every use of any term in `text`, leftmost first, the longest on a tie, never overlapping. */
export function findTerms(terms: readonly Term[], text: string): TermHit[] {
  const hits: TermHit[] = [];
  for (const term of terms) {
    for (const re of term.matchers) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) if (m.groups?.["own"] === undefined) hits.push({ start: m.index, end: m.index + m[0].length, term });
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

/**
 * The tooltip's words for a term: the behaviour it maps onto, or that it is only in this game. Not "<title>'s own":
 * "Her Mark's own." reads as a mark's (story v3, BUILD.md K11).
 */
export function familiarLine(t: Term, game: string): string {
  return t.familiar === null ? `Only in ${game}.` : `Familiar as ${t.familiar.name}: ${t.familiar.line}.`;
}
