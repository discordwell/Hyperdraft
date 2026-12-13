/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Delve's client: the shell (packages/shell/src/game.ts) over the chassis with delve's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx). The shell's build reaches this module as
// `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in (packages/shell/vite.config.ts):
// no line here carries the title or the hook (LN12), so changing either is one edit to game.json.

import type { AudioTable, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { PAGE_BEDS, beatSound } from "../audio/cues.ts";
import { tierName } from "../mechanics/course/words.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { art, stage } from "./art.tsx";
import { cues } from "./beats.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import type { Shape } from "./shape.tsx";
import { GUARD_LINE } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { views } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads delve's id for both the id and the title. */
const id = env["VITE_YARD_GAME"] ?? "delve";

/** The tiers by name, low to high, and the first past the top, read off the module (ask T4-tier-names). */
const LADDER = `${TIER_NAMES.slice(0, -1).join(", ")} and ${TIER_NAMES.at(-1)}, then ${tierName(TIER_NAMES.length)} and on`;

/**
 * Every string here is a player's, held to docs/yard/harness/WORDS.md (LN34, the owner 2026-12-09), in the pack's names
 * (story synthesis section 12; T2 r3, T4 r4).
 *
 * `keywords` are the course's terms in the cards' own text (course/words.ts `cardText`), each a tooltip away: the shell
 * marks a keyword wherever a card's text says it, any case, with a plural s (packages/shell/src/ui/card/keywords.ts), and
 * nowhere else. A term no card says is left out, since nothing would ever show it (test/words.test.tsx holds it): so no
 * "worked edge" (Temper's words name the cards, T5 r4 looker-screen S31) and no "King's Folk" (the run page counts them).
 * The statuses (Rise, Ravenous) carry their own words on their chips.
 */
export const words: GameWords = {
  title: env["VITE_YARD_TITLE"] ?? id,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // G2 (the architect, 2026-12-12): the statistics drawer (stats.tsx), the run's counts.
  drawers: { deck: "Deck", draw: "Draw pile", discard: "Discard pile", stats: "This run" },
  // The plate's shield is Guard, as every screen of this game says it (T7 r4 fixer, 2026-12-09, LN37 (2)).
  block: { word: "Guard", line: "A hit takes Guard before it takes health." },
  keywords: {
    // T7 r4 fixer, 2026-12-09 (looker-first-timer F5): the cards say "course" and nothing said what it is.
    course: "The row where you place cards. Work activates them from left to right.",
    "beside the course": "These cards activate every turn without taking up a block.",
    Width: "The number of blocks a card needs. There’s no energy cost.",
    Work: "Activate your row from left to right. Then enemies act.",
    Guard: GUARD_LINE,
    tier: `From low to high, the tiers are ${LADDER}. Most cards' numbers grow with their tier.`,
    Cairn: "A stack of stones that stays on its block. At every Work, every card to its right gains a tier.",
    front: "The foe nearest you. Your hits strike it unless the card says otherwise.",
    seam: "The vein of ore in the last block of the course. Digging it makes noise.",
    ore: "Spend ore at the forge between fights to upgrade cards.",
    noise: "Digging and some structures make noise. Fill the meter and another enemy arrives in one or two turns.",
    lit: "In your light. You can see what a lit foe will do, and the dark doesn't help it.",
    "night thing": "A nocturnal enemy, such as a wolf or a risen stone. Some cards only affect these enemies.",
    meadow: "Only the front enemy starts in the light. Enemies in the dark hide their moves and bypass Guard. Walls still stop them.",
  },
};

/**
 * Sounds by beat and beds by kind of page (G5; the cue table, the patches and the beds are in games/delve/audio). The
 * shell plays none of it yet (ask G5-shell-plays), and its table cannot yet say a run's act or a boss's fight, so a
 * run's own pages have no bed here until it can (ask G5-shell-audio-shape; audio/cues.ts `bedFor` holds the rule).
 */
export const audio: AudioTable = { beds: PAGE_BEDS, sound: beatSound };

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
  audio,
  hooks: null,
});
