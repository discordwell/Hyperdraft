// The wiki's data a game starts from: `pnpm yard new` copies this folder to `yard/games/<game>/wiki/`, which the
// manifest names as its `wiki`. The wiki is built on what the game declares (packages/wiki/src/pack.ts `packWiki`): its cards,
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
import { game } from "../content/index.ts";
import { HAND, LIMIT, SACK, WINDOW } from "../content/night.ts";
import { REINDEER } from "../content/relics.ts";
import { readings } from "./readings.ts";

const { economy: eco, tuning } = game.content;
const front = REINDEER.map((id) => game.content.relics[id]!.name);

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  differ: {
    lede: "Santa Claude is a roguelike deckbuilder. You go from roof to roof with a sack of account resets for developers who have run into their limit, and you have a limit of your own.",
    standard: [
      `You draw ${tuning.draw} cards a turn. When you end your turn, your hand goes to your discard pile.`,
      "Foes show what they will do before they act. Block takes a hit before you do.",
      "A won fight pays cookies and a card. Hard fights and bosses pay an artifact as well.",
      `Your health is what is left of the night, ${eco.maxHp} minutes. With none left the run is over.`,
    ],
    different: [
      { title: "The limit does not come back each turn", text: `Every card uses some of your limit of ${LIMIT}, and the limit is whole again only every ${WINDOW} turns: a full turn, a middle one, a dry one. What everybody does until then is shown.`, rules: ["limit.clock"] },
      { title: "A present is a reset", text: `Open one out of your sack and your limit is whole at once, with a new hand of ${HAND}. You have ${SACK} as an act begins, and none can be bought or found.`, rules: ["limit.present", "limit.sack"] },
      { title: "The developers are waiting for the same presents", text: "At the end of every won fight somebody is asleep at a desk. Leave them one and you get what they are good at, for the rest of the night. In the last fight they give it back.", rules: ["limit.desk"] },
      { title: "Somebody goes in front", text: `Before the first house you choose who pulls the sleigh: ${front.slice(0, -1).join(", ")} or ${front.at(-1)}. Each changes how your limit is used.`, rules: [] },
    ],
  },
  terms: [],
  sectionTitles: { limit: "The limit" },
  own: { readings },
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts).
  credits: CREDITS,
};
