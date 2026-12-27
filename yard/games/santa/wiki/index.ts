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

import type { MechChips } from "../../../packages/wiki/src/intents.ts";
import type { PackWikiData } from "../../../packages/wiki/src/pack.ts";
import { CREDITS } from "../client/credits.ts";
import { WORD } from "../client/word-signs.ts";
import { game } from "../content/index.ts";
import { HAND, LIMIT, SACK, WINDOW } from "../content/night.ts";
import { REINDEER } from "../content/relics.ts";
import { LOOK } from "./look.ts";
import { files, listed, pictures } from "./pictures.ts";
import { readings } from "./readings.ts";

const { economy: eco, tuning } = game.content;
const front = REINDEER.map((id) => game.content.relics[id]!.name);

/** A foe's own deeds by the signs the fight has for them (client/glyphs.tsx `wordGlyph`). */
const mechChips: MechChips = (op) => [{ glyph: WORD[op.ev] ?? (op.ev.startsWith("warms") ? "warms" : op.ev), n: typeof op.n === "number" ? (op.n > 0 ? String(op.n) : "") : op.n.base > 0 ? `${op.n.base}+` : "X", family: "harm" }];

/** The game's wiki data, built on its pack (packages/wiki/bin/which-game.ts). */
export const wikiData: PackWikiData = {
  differ: {
    lede: "Santa Claude is a roguelike deckbuilder. Christmas is over and the promotion is not, so he still works: you go from roof to roof with a sack of account resets for developers who have run out of tokens, and you have tokens of your own.",
    standard: [
      `You draw ${tuning.draw} cards a turn. When you end your turn, your hand goes to your discard pile.`,
      "Foes show what they will do before they act. Block stops that much damage from hits.",
      "When you win a fight, you get cookies and a card. Hard fights and bosses give you an artifact too.",
      `You start with ${eco.maxHp} health. At 0 the run is over.`,
    ],
    different: [
      { title: "Your tokens do not come back each turn", text: `You pay for cards with ${LIMIT} tokens, and you have ${LIMIT} again only every ${WINDOW} turns: a full turn, a middle turn, a dry turn. You see what every foe does until then.`, rules: ["limit.clock"] },
      { title: "A present is a reset", text: `Open one from your sack: your tokens go back to ${LIMIT} at once, and you discard your hand and draw ${HAND} new cards. You have ${SACK} when an act begins, and you cannot buy or find any.`, rules: ["limit.present", "limit.sack"] },
      { title: "The developers are waiting for the same presents", text: "After every fight you win, somebody is asleep at a desk. Give them a present, and you get what they are good at, for the rest of the run. In the last fight, they send you 1 token.", rules: ["limit.desk"] },
      { title: "Somebody goes in front", text: `Before the first house you choose who pulls the sleigh: ${front.slice(0, -1).join(", ")} or ${front.at(-1)}. Each changes how your tokens work.`, rules: [] },
    ],
  },
  terms: [],
  sectionTitles: { limit: "Tokens" },
  own: { readings },
  // The painted pictures (pictures.ts), and for what has none, and for every sign, what the client draws.
  drawn: "client",
  pictures,
  files,
  listed,
  look: LOOK,
  partGlyphs: { block: "guard", arrives: "arrive", hesitate: "waits" },
  mechChips,
  // The words beside a foe's signs stay as they were before the signs were drawn (2026-12-25).
  glyphs: { hit: { title: "hit" }, guard: { title: "block" }, arrive: { title: "arrives" } },
  // What the game takes from elsewhere, the same list its client's credits page draws (../client/credits.ts).
  credits: CREDITS,
};
