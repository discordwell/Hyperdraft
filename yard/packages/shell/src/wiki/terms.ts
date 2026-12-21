// The game's terms as the shell reads them (game.ts `GameWords.terms`): compiled once per terms object by the wiki's
// registry (packages/wiki/src/registry.ts), with the game's title taken whole first and its things' names read before
// any term. Null for a game that gives none, and wherever no store is (a part drawn alone in a test).

import { useContext } from "react";
import type { CompiledTerm, CompiledTerms, GameTerms } from "../../../wiki/src/registry.ts";
import { compileTerms } from "../../../wiki/src/registry.ts";
import { StoreContext } from "../app/context.tsx";

const compiled = new WeakMap<GameTerms, CompiledTerms>();

/** `terms` compiled, once per object; null for none. */
export function compiledTerms(terms: GameTerms | undefined, title?: string): CompiledTerms | null {
  if (terms === undefined) return null;
  let c = compiled.get(terms);
  if (c === undefined) {
    c = compileTerms(terms, title);
    compiled.set(terms, c);
  }
  return c;
}

/** The game's compiled terms, or null: a game without terms, or no store. */
export function useTerms(): CompiledTerms | null {
  const store = useContext(StoreContext);
  return store === null ? null : compiledTerms(store.game.words.terms, store.game.words.title);
}

/** The term a word names whole, any case (a status chip's title, "CRACKS 2" read as "Cracks"), or null. */
export function termNamed(terms: CompiledTerms | null, word: string): CompiledTerm | null {
  if (terms === null) return null;
  const w = word.replace(/\s+\d+$/, "").trim().toLowerCase();
  return terms.terms.find((t) => t.name.toLowerCase() === w || (t.forms ?? []).some((f) => f.toLowerCase() === w)) ?? null;
}

/** The page of a term (the wiki's address, `t:<id>`). */
export const termPage = (id: string): string => `t:${id}`;
