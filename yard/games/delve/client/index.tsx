/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Delve's client: the shell (packages/shell/src/game.ts) over the chassis with delve's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx). The shell's build reaches this module as
// `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in (packages/shell/vite.config.ts):
// no line here carries the title or the hook (LN12), so changing either is one edit to game.json.

import { starterTier } from "../../../packages/core/src/index.ts";
import type { GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { CREDIT_PARTS } from "../audio/credits.ts";
import { game } from "../content/index.ts";
import MANIFEST from "../game.json" with { type: "json" };
import { edgeBarWords } from "../mechanics/course/ops/edges.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { numberWord, tierName } from "../mechanics/course/words.ts";
import { TIER_NAMES } from "../mechanics/types.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { cues } from "./beats.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { numbers } from "./numbers.tsx";
import { glyphs } from "./glyphs.tsx";
import type { Shape } from "./shape.tsx";
import { GUARD_LINE } from "./shape.tsx";
import { voxel, SIGNS_CSS } from "./skin.tsx";
import { Descent, lanternCss } from "./skin/theatre.tsx";
import { slice } from "./slice.tsx";
import { TURN_CSS, turn } from "./turns.ts";
import { ANSWERS_CSS } from "./answers.ts";
import { NO_CSS, watchNo } from "./no.ts";
import { blockCss } from "./blocks.ts";
import { goesOn, runSaid, views } from "./views.tsx";
import { hardLine } from "./hard.ts";
import { cardFace, tutorial, upgradesOf, why } from "./wiki.tsx";
import { boards } from "./lesson.ts";
import { terms } from "../wiki/terms.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads delve's id, and the title from the manifest. */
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
 * "King's Folk" (the run page counts them). A4 r2 (2026-12-18; LN449): no card, rule or tooltip says "worked edge".
 * The statuses (Rise, Ravenous) carry their own words on their chips.
 */
/** What the meadow's dark does to a foe in it, by the tuning's `fellDark` (rule light.fell): said after "your light". */
const MEADOW_DARK: Readonly<Record<typeof COURSE_TUNING.fellDark, string>> = {
  strike: ": a foe in the dark there hides its next move, and its hits get past your Guard, though not your walls",
  unread: ": a foe in the dark there hides its next move",
  none: "",
};

export const words: GameWords = {
  // The owner, 2026-12-20 (LN670): "Let's compromise and make the title "Delve!" I will probably change it a couple
  // more times :-/" (it was The King Below). He expects to change it again, so game.json is its one home (LN12) and no
  // code or test spells it: the build hands it in, and outside a build it is read from there too.
  // test/title.test.tsx holds that every place a player reads it reads the manifest.
  title: env["VITE_YARD_TITLE"] ?? MANIFEST.title,
  hook: env["VITE_YARD_HOOK"] ?? null,
  // What the game takes from elsewhere, made from its beds (audio/credits.ts): the shell's credits page, from the title.
  credits: CREDIT_PARTS,
  // G2 (the architect, 2026-12-12): the statistics drawer (stats.tsx), the run's counts.
  drawers: { deck: "Deck", draw: "Draw pile", discard: "Discard pile", stats: "This run" },
  // The plate's shield is Guard, as every screen of this game says it (T7 r4 fixer, 2026-12-09, LN37 (2)).
  block: { word: "Guard", line: "A hit takes Guard before it takes health." },
  keywords: {
    // A3 r1 (LN159; the true-text judge's T1): a card that leaves says so in these words, and this is what it means.
    // 2026-12-23, as asked: "Frees its block", what the player gets from it.
    // A4 r2 (2026-12-18; LN449): "Work" keeps one meaning, the turn's act, so beside the course a card fires, not "works".
    "Frees its block": "After the Work it is laid in, it stands beside the course. There it takes up no block, it fires at every Work, and a light stays lit.",
    "Once a fight": "Once it fires, it is gone for the rest of the fight. It is back in your deck for the next.",
    "On loan": "Lay it, and it goes back to the King once the fight is won. The card laid after it gains a tier for good, once for each card on loan.",
    Width: "The number of blocks a card needs. A card that says none needs one. There’s no energy cost.",
    Work: "Activate your row from left to right. Then enemies act.",
    Guard: GUARD_LINE,
    tier: `From low to high, the tiers are ${LADDER}. Most cards' numbers grow with their tier.`,
    // A4 r2 integrator (2026-12-19, LN443, LN448; ask A3-keyword-words (2)): it said every Cairn lifts the cards to its
    // right, and Waymark, Standing Stone, Guide Stone and Heaped Cairn count as a Cairn and lift nothing there. The card
    // named Cairn says its lift on its own face.
    Cairn: "A stack of stones that stays on its block. Some cards grow with the Cairns standing on the course. A card that says Cairn is one for them, and does only what its own words say. You find them among the rewards.",
    // 2026-12-22 (Bright as Day): the word is this game's own, read off what a card does (course/ops/row.ts `isAttack`).
    attack: "A card that hits a foe and does not stay on its block. Its words say for how much.",
    front: "The foe nearest you. Your hits strike it unless the card says otherwise.",
    // A3 r1 (LN159): when a card digs is said here, since every digger follows it (course/words.ts; ask T7-dig-words's condition kept).
    // A4 r2 (LN447, LN458): a fire after the seam is dug out is never lost. It lands on what stands next: the next ore
    // while the seam holds any, and with none left the card does what it does (work.ts `faceOf`: no face on a seam dug
    // out). Said here, the rule every digger follows, since Keld's Heirloom's face has no words to spare.
    seam: `The vein of ore in the last block of the course. A card that digs, laid there, digs in place of what it does while the seam holds ore, if it is no more than ${numberWord(COURSE_TUNING.digReach)} ${COURSE_TUNING.digReach === 1 ? "metal" : "metals"} softer than the seam. A fire after the seam is dug out does what the card does, so a second fire is never lost. Digging makes noise.`,
    ore: "Spend ore at the forge between fights to upgrade cards.",
    // A3 r1 (LN159): "Noise 1." on a card is this keyword's form (the true-text judge's T1).
    noise: "Digging and some cards make noise. A card marked Noise and a number makes that much each time it fires. Each 3 noise stirs what sleeps in the rock by the seam, or wakes it.",
    // A3 r1 (LN159): the meadow's dark and its shy are said here, where every light's words show "lit", since a light's
    // face says only that it lights (course/words.ts; ask T7-lamp-words's condition kept).
    // A4 r2 integrator (2026-12-19, LN376, LN443; ask A3-keyword-words (4)): what the meadow's dark does to a foe in it
    // (rule light.fell, course/index.ts `beforeBlock`), as the tuning's `fellDark` has it.
    lit: `In your light. You can see what a lit foe will do, and the dark doesn't help it. On the meadow, where the first act's fights are, only the front foe stands in your light${MEADOW_DARK[COURSE_TUNING.fellDark]}, and a night thing still in the dark when a light you set reaches it loses its next move.`,
    "night thing": "A nocturnal enemy, such as a wolf or a risen stone. Some cards only affect these enemies.",
    // A3 r1 (2026-12-12; the true-text judge's T1 to T3, LN159): a rule every card of a kind follows is the keyword's,
    // so each face holds its numbers in the words a card holds (`cards.words`).
    Stays: "It keeps its block for the rest of the fight and fires at every Work.",
    Wall: "A wall keeps its block and takes the foes' hits after your Guard and before your health. It starts with its first number and gains the second each time it fires after that.",
    flat: "A wall lying flat at 0 health keeps its block and stands again the next time it fires.",
    // A4 r2 (2026-12-18; LN449, LN456): what Temper counts is said here, in the game's own sentence (course/ops/edges.ts),
    // only where it counts fewer than every edge.
    // A4 r2 integrator (2026-12-19, LN443, LN448; ask A3-keyword-words (1)): it said "a card that hits", and Drive Home,
    // Swing and a dozen more hit and are no edge. An edge is the card whose words open with "Edge" (course/words.ts).
    edge: `A card whose words open with Edge, like a Pick, a Mattock or a Chisel. Not every card that hits is an edge. Temper lifts edges.${((bar) => (bar === null ? "" : ` ${bar}.`))(edgeBarWords(COURSE_TUNING, starterTier(game)))}`,
  },
};

/** The notes a mouse opens are 17 px (2026-12-23, off a film). */
const NOTES_CSS = "@media (hover: hover) { .tip { --fs-sm: 17px; } }\n";

// The turns' dress, what answers the pointer and the size of a card's signs and notes stand with the document, for every page.
if (typeof document !== "undefined") {
  const dress = document.createElement("style");
  dress.dataset["turns"] = "";
  dress.textContent = TURN_CSS + ANSWERS_CSS + SIGNS_CSS + NOTES_CSS + NO_CSS;
  document.head.append(dress);
  // The built page's title is drawn in Node, where a document stands in for the sheets and nobody presses. Regression
  // (2026-12-23): this listened on a window there, and the built game opened on a bare waiting page.
  if (typeof window !== "undefined") watchNo();
}

/** The skin with the game's own rules: the blocks' look, and the lantern by the title's name. They are the skin's, for the page has its sheet before its script (2026-12-23: the title's buttons and their words moved by 2 px as it came). */
const dressed = { ...voxel, sheet: blockCss() + lanternCss() };

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  // The game's terms (the YARD kit's design 2.1; wiki/terms.ts, the lane's registry): every sentence drawn marks them.
  words: { ...words, terms, hard: hardLine(game) },
  // The in-game wiki's parts, each card's upgrades and the first fight's guide (client/wiki.tsx).
  wiki: { cardFace, why },
  upgradesOf: (face, m) => upgradesOf(face, m),
  tutorial,
  boards,
  engine,
  skin: { skins: [dressed], pick: () => dressed },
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
  // The kit's stage 2 (2026-12-19): the owner asked to play delve on a phone, by touch alone, in landscape (phone/).
  forms: ["desk", "phone"],
  // His window is 1728 by 934 (the owner's brief, 2026-12-22): every page fills it.
  fillsWindow: true,
  // A page that changes under his hand takes no press there at first (the shell's ui/settle.ts). Regression (a fresh
  // player, 2026-12-22): a keepsake taken, the cards came up where it had stood, and his next click took one unread.
  settleMs: 500,
  // A blow's number in blocks, over the wound, as large as the blow (2026-12-23, as asked).
  numbers,
  // Each page gives way to the next in the game's own way (turns.ts, whose sheet stands with the document).
  turn,
  runSaid,
  goesOn,
  // The title's mine and Wren at its mouth, on a phone held upright: the scene is painted at any shape.
  cover: { scene: Descent, early: true },
});
