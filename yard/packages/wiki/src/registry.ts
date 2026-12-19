// One registry of a game's rule terms (docs: the YARD kit's design 2.1): what the game's keywords, the wiki's glossary,
// the popouts, a mechanic's page, the ask box and the wiki's checks all read. A game states its terms once, in
// `yard/games/<id>/wiki/terms.ts` (`terms: GameTerms`); a status's row in the game's status table and its term are one
// thing (game-terms.ts `termsOf`: a term of a status's id replaces the row's).
//
// Browser-safe: it imports types only from @yard/core and the matcher (match.ts), which imports nothing, so a game's
// client bundles it (test/registry.test.ts walks its imports). Matching is the glossary's: a form as written, a
// capitalised form a proper name that matches only as written, plurals only where a form writes them ("waves?"), the
// game's title taken whole first.

import type { StatusDef } from "@yard/core";
import type { Hit } from "./match.ts";
import { findHits, formMatchers, slugOf } from "./match.ts";

export type TermKind = "status" | "keyword" | "symbol" | "term";

/** A thing of the game a term names: a card, a trophy (core relic), a foe (core enemy), a status or a module rule, by id. */
export type Ref = { readonly kind: "card" | "trophy" | "foe" | "status" | "rule"; readonly id: string };

export type GameTerm = {
  /** Lower case, hyphens; stable; the page's address. A status's term has its status's id (`termIdOf`). */
  readonly id: string;
  /** As the game writes it. */
  readonly name: string;
  readonly kind: TermKind;
  /** The forms it is found by (match.ts): case as written, "waves?" plurals. Absent: its name alone. */
  readonly forms?: readonly string[];
  /** The popout: one or two short sentences, with the numbers. */
  readonly short: string;
  /** The mechanic's page: exactly how it works, with its numbers, a line each. */
  readonly page: readonly string[];
  /** The rule ids (core `MechRule.id`) it rests on, the defining rule first. */
  readonly rules: readonly string[];
  /** The cards, trophies and foes that make it (give it, start it, add to it), read from the game's data (roles.ts). */
  readonly makes: readonly Ref[];
  /** The ones that read it (count it, spend it, grow by it), read from the game's data. */
  readonly reads: readonly Ref[];
  readonly glyph?: string;
};

export type GameTerms = { readonly game: string; readonly terms: readonly GameTerm[] };

export type CompiledTerm = GameTerm & { readonly matchers: readonly RegExp[] };
export type CompiledTerms = { readonly game: string; readonly terms: readonly CompiledTerm[]; readonly byId: ReadonlyMap<string, CompiledTerm> };
export type TermHit = Hit<CompiledTerm>;

/** What makes an id: lower case letters and digits, words joined by one hyphen. */
export const TERM_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** A term's id from a name or a status's id ("Leaves its block" -> "leaves-its-block"). */
export const termIdOf = (s: string): string => slugOf(s);

/**
 * The terms made ready to find. With the game's title, no form matches inside it. Throws on a repeated id or an id that
 * is not lower case and hyphens: a page's address must be one thing's.
 */
export function compileTerms(terms: GameTerms, title?: string): CompiledTerms {
  const byId = new Map<string, CompiledTerm>();
  for (const t of terms.terms) {
    if (!TERM_ID.test(t.id)) throw new Error(`${terms.game}: the term ${JSON.stringify(t.name)} has the id ${JSON.stringify(t.id)}, which is not lower case words joined by hyphens`);
    if (byId.has(t.id)) throw new Error(`${terms.game}: two terms have the id ${t.id}`);
    byId.set(t.id, { ...t, matchers: formMatchers(t.forms ?? [t.name], title) });
  }
  return { game: terms.game, terms: [...byId.values()], byId };
}

/** Every use of a term in `text`: start, end and term, leftmost first, the longest on a tie, never overlapping. */
export function findTerms(c: CompiledTerms, text: string): readonly TermHit[] {
  return findHits(c.terms, text);
}

/** The distinct terms `texts` use, in order of first use. */
export function termsUsed(c: CompiledTerms, ...texts: readonly string[]): CompiledTerm[] {
  const out: CompiledTerm[] = [];
  for (const t of texts) for (const h of findTerms(c, t)) if (!out.includes(h.term)) out.push(h.term);
  return out;
}

/** A status's row as a term: its name, and its note as the popout says it (the note's own "Name: " opening dropped, since the popout is titled with the name). */
export function statusRow(d: Pick<StatusDef, "id" | "name">, note: string): GameTerm {
  const said = note.startsWith(`${d.name}: `) ? note.slice(d.name.length + 2) : note;
  const short = `${said.charAt(0).toUpperCase()}${said.slice(1)}${/[.!?]$/.test(said) ? "" : "."}`;
  return { id: termIdOf(d.id), name: d.name, kind: "status", short, page: [short], rules: [], makes: [], reads: [] };
}

/** The status rows with the game's terms over them: a term of a status's id takes its row's place; the rest follow in their order. */
export function withStatusRows(rows: readonly GameTerm[], terms: GameTerms): GameTerms {
  const given = new Map(terms.terms.map((t) => [t.id, t]));
  const rowIds = new Set(rows.map((r) => r.id));
  return { game: terms.game, terms: [...rows.map((r) => given.get(r.id) ?? r), ...terms.terms.filter((t) => !rowIds.has(t.id))] };
}

/** The page a thing has in `wiki/ask.json`: `t:` a term (a status by its term), `c:` a card, `r:` a trophy, `e:` a foe, `u:` a rule. */
export function pageOf(ref: Ref): string {
  switch (ref.kind) {
    case "card":
      return `c:${ref.id}`;
    case "trophy":
      return `r:${ref.id}`;
    case "foe":
      return `e:${ref.id}`;
    case "status":
      return `t:${termIdOf(ref.id)}`;
    case "rule":
      return `u:${ref.id}`;
  }
}
