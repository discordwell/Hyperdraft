// The game's terms as the client reads them: yard/games/four-dollars/wiki/terms.ts, the one list its wiki, its ask box
// and every sentence on its screens share, compiled once with the game's title and the names of its things taken whole.
// In a build they come behind the first scene (words.ts), and what is on screen is read again with them.

import { useSyncExternalStore } from "react";
import type { CompiledTerm, GameTerms, TermHit } from "../../../../wiki/src/registry.ts";
import { compileTerms, findTerms } from "../../../../wiki/src/registry.ts";
import { spare } from "../app/spare.ts";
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
  void runIn();
}

/**
 * Reads two texts that nobody sees. A browser makes a pattern ready as it first runs and once more, for speed, the second
 * time, and a sentence is read by some thirteen hundred of them: that fell on the first two things pointed at.
 */
async function runIn(): Promise<void> {
  for (const text of ["a", "b"]) {
    await spare();
    termsIn(text);
  }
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

/** What a card's face says, as far as its words go. */
type Said = { readonly type: string; readonly text: string };

/** The terms on a card's face, its kind's among them where that is one to know. */
export const cardTerms = (f: Said): readonly CompiledTerm[] => [...new Set(termsIn(`${f.type === "habit" ? "Habit. " : ""}${f.text}`).map((h) => h.term))];

/** The words every turn is played with. What they name lies on the table from the first fight on. */
const EVERY_TURN: ReadonlySet<string> = new Set(["turn", "enemy-turn", "hand", "attack", "skill", "draw", "deck", "draw-pile", "discard", "discard-pile", "energy", "hp", "block", "spend", "spend-limit", "case", "step"]);

/** The mark his profile keeps (`ClientProfile.taught`) of a word whose meaning has stood before him on a card. */
export const wordRead = (id: string): string => `word:${id}`;

/**
 * The terms on an offered card that are new to him: no turn is played with them, and either no card of his deck says them
 * or he has never had their meaning before him. Regression (a stranger, 2026-12-24): he took a card that says "Paired:"
 * without pointing at it, and from then on no card explained the word.
 */
export function newTerms(offered: Said, deck: readonly Said[], taught: readonly string[]): readonly string[] {
  const known = new Set(deck.flatMap((c) => cardTerms(c).map((t) => t.id)).filter((id) => taught.includes(wordRead(id))));
  return cardTerms(offered).map((t) => t.id).filter((id) => !known.has(id) && !EVERY_TURN.has(id));
}

/** The term a title names whole, its number left off ("Exposed 2"), or null. */
export function termNamed(title: string): CompiledTerm | null {
  const w = title.replace(/\s+\d+$/, "").trim().toLowerCase();
  return TERMS.terms.find((t) => t.name.toLowerCase() === w || (t.forms ?? []).some((f) => f.toLowerCase() === w)) ?? null;
}

/** The wiki page of a term. */
export const termPage = (id: string): string => `t:${id}`;
