// The game's terms as the client reads them: yard/games/four-dollars/wiki/terms.ts, the one list its wiki, its ask box
// and every sentence on its screens share, compiled once with the game's title and the names of its things taken whole.
// In a build they come behind the first scene (words.ts), and what is on screen is read again with them.

import { useSyncExternalStore } from "react";
import type { CompiledTerm, GameTerms, TermHit } from "../../../../wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../../wiki/src/registry.ts";
import { skin } from "../theme/skin.ts";
import { WORDS } from "./words.ts";

const compiled = (t: GameTerms) => compileTerms(t, skin.title.name);

export let GAME_TERMS: GameTerms = WORDS ?? { game: "", terms: [] };
export let TERMS = compiled(GAME_TERMS);

const ears = new Set<() => void>();
export const onTerms = (fn: () => void): (() => void) => {
  ears.add(fn);
  return () => void ears.delete(fn);
};

/** The words have come. */
export function bringTerms(terms: GameTerms): void {
  GAME_TERMS = terms;
  TERMS = compiled(terms);
  found.clear();
  for (const fn of [...ears]) fn();
}

/** The terms for a part that marks them, drawn again when they come. */
export const useTerms = (): typeof TERMS => useSyncExternalStore(onTerms, () => TERMS, () => TERMS);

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
