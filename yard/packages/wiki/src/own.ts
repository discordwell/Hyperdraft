// What a game's wiki says in its own words, beside what the builder computes from its data: the manual's opening and
// layout, and the few lines of the pages that tell how its run works. The builder holds no game: the first game's lines
// are its own data (noir/own.ts), and any other game's are written from its words table (pack.ts `ownOf`) until its
// wiki module states its own.

import type { Manual } from "./manual.ts";
import type { Model } from "./model.ts";

/** A rule a line cites, from the page that holds it: `rule(n)` links "rule n", `refs(ns)` links each number alone. */
export type Cite = { readonly rule: (n: number) => string; readonly refs: (ns: readonly number[]) => string };

/** The lines of the pages a game words itself, each a sentence or two, "" for none. */
export type OwnLines = {
  /** After "All N relics." on the relics page. */
  readonly relics: string;
  /** After the cards page's note on upgrades. */
  readonly cards: string;
  /** The rarity legend's second sentence: what offers which rarity. */
  readonly rarity: (c: Cite) => string;
  /** Before "Point at an icon" under an enemy's intents. */
  readonly intents: (c: Cite) => string;
  /** Under the figures an enemy may wear: why it wears them. */
  readonly drawnAs: (c: Cite) => string;
  /** The fights' page's lede. */
  readonly cases: (c: Cite) => string;
  /** The fold over a fight's own page, by its act. */
  readonly caseFold: (act: number) => string;
  /** The people page's lede. */
  readonly people: string;
  /** The examples page's lede. */
  readonly examples: string;
};

export type WikiOwn = {
  /** The manual, from the model: the game's own title, opening and sections. */
  readonly manual: (model: Model) => Manual;
  readonly lines: OwnLines;
  /** The card filter's name for each deck (a card's archetype), by id; a deck not named is its id with a capital. */
  readonly deckNames: Readonly<Record<string, string>>;
  /** The symbols the card filter offers, in order; empty, the symbols the cards carry. */
  readonly symbols: readonly string[];
  /** A table shown at the head of a rule's section, by the rule's number. */
  readonly ruleTables: Readonly<Record<number, (model: Model) => string>>;
  /** The rule whose text leads the flags page, or null. */
  readonly flagsRule: number | null;
};
