// The wiki's data a game starts from (stage W1): W1 copies this file to `yard/games/<game>/wiki/index.ts` and names it
// as the manifest's `wiki`. The wiki is built on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards,
// relics, enemies and fights from its pack, its rules from its mechanic modules (each module's rules a section), each
// status of its table as a glossary entry, its hero and its word for a fight from its words table. This file adds what
// only a person writes, each part in the game's own words (docs/yard/harness/WORDS.md): what is true now, no strategy.
//
// - `differ`: the front page, for a player who knows the genre. What is standard, a line each; then each thing that is
//   different, with the rules (their numbers in the wiki's rule book) that give it in full. `wiki.pages` fails an
//   empty one.
// - `terms`: each keyword the cards and rules use beyond the statuses, mapped to the genre's word where its behaviour is
//   that word's (core CANONICAL). A term of a status's id replaces the one read from the status table.
// - `sectionTitles`: a title for each module's rules, by the module's id, where its id is not the player's word.
// - `glyphs` and `partGlyphs`: the client's glyph set (its glyphs file's bodies and names), and the glyph each part of an
//   intent draws, so intents and statuses show their icons.
// - `people`, `examples`, `own`: the story's people, executable examples, and the game's own lines on its pages.
// - `credits`: what the game takes from elsewhere, read from its client's list (../client/credits.ts), on a page of its own.

import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { CREDITS } from "../client/credits.ts";

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  differ: { lede: "", standard: [], different: [] },
  terms: [],
  sectionTitles: {},
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts).
  credits: CREDITS,
};
