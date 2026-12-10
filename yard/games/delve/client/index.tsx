/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Delve's client: the shell (packages/shell/src/game.ts) over the chassis with delve's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx). The shell's build reaches this module as
// `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in (packages/shell/vite.config.ts):
// no line here carries the title or the hook (LN12), so changing either is one edit to game.json.

import type { GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { art, stage } from "./art.tsx";
import { cues } from "./beats.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { views } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads delve's id for both the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "delve";

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md (LN34, the owner 2026-12-09).
 *
 * `keywords` are the course's terms in the cards' own text (course/words.ts `cardText`), each a tooltip away: the shell
 * marks a keyword wherever a card's text says it, any case, with a plural s (packages/shell/src/ui/card/keywords.ts). A
 * term no card says is left out, since nothing would ever show it: the statuses (Rise, Ravenous) carry their own words
 * on their chips, and the cards spell out what "stands" and "used up" meant (T5 r4). "the Fell" keeps its article, so
 * the verb ("fells it") is never marked.
 */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  drawers: { deck: "Deck", draw: "Draw pile", discard: "Discard pile" },
  // The plate's shield is Guard, as every screen of this game says it (T7 r4 fixer, 2026-12-09, LN37 (2)).
  block: { word: "Guard", line: "Hits take Guard before health." },
  keywords: {
    // T7 r4 fixer, 2026-12-09 (looker-first-timer F5): the cards say "course" and nothing said what it is.
    course: "The row of blocks along the floor. You lay your cards on it, and Work fires everything on it from the left.",
    Width: "How many blocks of the course the card takes. It's the only thing a card costs.",
    Work: "Press Work and everything on the course fires, left to right. Then the foes take their turn.",
    Guard: "Guard takes a hit before your walls and your health do. It's gone at the start of your next turn.",
    tier: "From low to high, the tiers are bare, slate, bluesilver, salt-iron and roots-metal. The higher a card's tier, the bigger its numbers.",
    front: "The foe nearest you. Your hits strike it unless the card says otherwise.",
    seam: "The vein of ore in the last block of the course. Digging it makes noise.",
    ore: "You keep the ore you dig. Between fights the forge can spend it to raise a card a tier.",
    noise: "Digging and some built things make noise. Make enough and the dark hears you, and something comes a turn or two later.",
    lit: "Standing in your light, where the dark can't help it.",
    "night thing": "A creature the dark woke, like the wolves. Some lights and daylight work only on night things.",
    "built thing": "A card that stays standing after it fires, like a wall or a Lampstone. It fires again at every Work.",
    "the Fell": "The hill your village stands on, where the first fights are. Only the front foe stands in your light there. The ones behind it hide what they will do, and only a wall stops their hits.",
  },
};

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  words,
  engine,
  skin: skins,
  art,
  glyphs,
  views,
  slice,
  cues,
  stage,
  // A lay is a drag from the hand to a block (or a click on the card, then on the block); Work, a lift and every other
  // action are clicked (gestures.tsx).
  gestures,
  frames,
  facts,
  audio: null,
  hooks: null,
});
