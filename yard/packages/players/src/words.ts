// What a page tells beside its words: every word a game's terms know opens a pop-up wherever it stands (a card on offer, a
// shop, the map), and what an answer gives is drawn whole. A session has nothing to point at, so it tells a word where it
// first stands on a screen, once a run, and every one of the screen's with `show --all`.
// Regression (test players of Mothlight, Delve! and Everybody Back In, 2026-12-25): cards that name Undermined, Firefly or
// Hype were chosen blind, since a status was explained only once somebody in the fight had it, and other words never.

import type { CardFaceView, Game, GameState } from "@yard/core";
import { kindSaid, observe, offerView, relicText, topTier, wordsOf } from "@yard/core";
import { offeredCard } from "@yard/protocol";
import { termsOf } from "../../wiki/src/game-terms.ts";
import type { AskRule, CompiledTerms, GameTerms } from "../../wiki/src/registry.ts";
import { compileTerms, termsUsed, thingNames } from "../../wiki/src/registry.ts";

export type PageWords = { readonly terms: CompiledTerms; readonly rules: ReadonlyMap<string, AskRule> };

/** A game's words as its page finds them. `rules`: those its terms file gives as pages, told with the word that rests on them; a numbered rule book is read in the manual. */
export function pageWords(game: Game, title: string, file: { readonly terms: GameTerms; readonly rules?: readonly AskRule[] }): PageWords {
  const all = termsOf(game, file.terms);
  return {
    terms: compileTerms(all, title, [...(all.names ?? []), ...thingNames(game)]),
    rules: new Map(wordsOf(game).ruleNumbers ? [] : (file.rules ?? []).map((r) => [r.id, r])),
  };
}

/** Somebody's speech, in which the page marks no word. */
const SPOKEN = /^.*: “[^”]*”$/gm;

export type Said = { readonly lines: readonly string[]; readonly ids: readonly string[] };

/** The words in `text` that `told` has not, a line each; with `on`, those that their pop-ups say in turn too. */
export function wordsIn(w: PageWords, text: string, told: readonly string[] = [], on = false): Said {
  const known = new Set(told), ids: string[] = [], lines: string[] = [];
  const say = (id: string, name: string, says: string): readonly string[] => {
    if (known.has(id)) return [];
    known.add(id);
    ids.push(id);
    lines.push(`  ${name}: ${says}`);
    return [says];
  };
  let texts: readonly string[] = [text.replace(SPOKEN, "")];
  do {
    texts = termsUsed(w.terms, ...texts).flatMap((t) => [
      ...say(t.id, t.name, t.short),
      ...t.rules.flatMap((id) => w.rules.get(id) ?? []).flatMap((r) => say(`rule:${r.id}`, r.title, r.text)),
    ]);
  } while (on && texts.length > 0);
  return { lines, ids };
}

/** The cards and relics that the answers on the screen give, by the names they are given by: all that a page draws beside them. */
export function thingsGiven(w: PageWords, game: Game, state: GameState): string[] {
  const { screen, run } = observe(game, state);
  const gives = "hub" in screen ? (screen.hub ?? []).flatMap((h) => h.gives ?? []) : [];
  if (gives.length === 0) return [];
  const card = (f: CardFaceView): string => `  ${offeredCard(f, wordsOf(game))}`;
  const tiers = Array.from({ length: topTier(game) + 1 }, (_, i) => i).reverse();
  const things = [
    ...Object.values(game.content.cards).flatMap((c) => tiers.map((tier) => ({ name: kindSaid(game, c.id, tier), says: () => card(offerView(game, { card: c.id, tier }, new Set(), state.run)) }))),
    ...Object.values(game.content.relics).map((r) => ({ name: r.name, says: () => `  ${r.name}: ${relicText({ game, combat: null }, r, undefined, state.run)}` })),
  ].sort((a, b) => b.name.length - a.name.length);
  const own = new Set([...run.deck.map((c) => kindSaid(game, c.card, c.tier)), ...run.relics.map((r) => r.name), ...w.terms.terms.map((t) => t.name)]);
  const lines = [...new Set(gives.flatMap((said) => {
    let rest = said;
    return things.flatMap((t) => {
      if (!standsIn(t.name, rest)) return [];
      rest = rest.replaceAll(t.name, "");
      return own.has(t.name) ? [] : [t.says()];
    });
  }))];
  return lines.length === 0 ? [] : ["What is named above:", ...lines];
}

const LETTER = /[\p{L}\p{N}+-]/u;

/** Whether a text says a name whole: "Slipstream" stands in neither "Slipstream+" nor "Slipstreams". */
function standsIn(name: string, text: string): boolean {
  for (let at = text.indexOf(name); at >= 0; at = text.indexOf(name, at + 1)) if (!LETTER.test(text[at - 1] ?? " ") && !LETTER.test(text[at + name.length] ?? " ")) return true;
  return false;
}
