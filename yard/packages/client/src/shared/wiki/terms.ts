// The game's terms as the client reads them: yard/games/four-dollars/wiki/terms.ts, the one list its wiki, its ask box
// and every sentence on its screens share, compiled once with the game's title and the names of its things taken whole.

import { terms } from "../../../../../games/four-dollars/wiki/terms.ts";
import type { CompiledTerm, TermHit } from "../../../../wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../../wiki/src/registry.ts";
import { skin } from "../theme/skin.ts";

export { terms as GAME_TERMS };

export const TERMS = compileTerms(terms, skin.title.name);

const found = new Map<string, readonly TermHit[]>();
/** The sentences kept read: a screen draws the same few hundred again and again. */
const KEPT = 2000;

/** The terms in a sentence, leftmost first. */
export function termsIn(text: string): readonly TermHit[] {
  let hits = found.get(text);
  if (hits === undefined) {
    if (found.size >= KEPT) found.clear();
    hits = findTerms(TERMS, text);
    found.set(text, hits);
  }
  return hits;
}

/** The term a title names whole, its number left off ("Exposed 2"), or null. */
export function termNamed(title: string): CompiledTerm | null {
  const w = title.replace(/\s+\d+$/, "").trim().toLowerCase();
  return TERMS.terms.find((t) => t.name.toLowerCase() === w || (t.forms ?? []).some((f) => f.toLowerCase() === w)) ?? null;
}

/** The wiki page of a term. */
export const termPage = (id: string): string => `t:${id}`;
