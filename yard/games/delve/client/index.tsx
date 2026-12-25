/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Delve's client: the shell (packages/shell/src/game.ts) over the chassis with delve's pack, wired from what each file
// of the client exports (the table at the end of shape.tsx). The shell's build reaches this module as
// `virtual:yard-game`. Its id, title and hook are the manifest's, which the build hands in (packages/shell/vite.config.ts):
// no line here carries the title or the hook (LN12), so changing either is one edit to game.json.

import { starterTier } from "../../../packages/core/src/index.ts";
import type { GameWords } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { CREDIT_PARTS } from "../audio/credits.ts";
import { game } from "../content/index.ts";
import MANIFEST from "../game.json" with { type: "json" };
import { edgeBarWords } from "../mechanics/course/ops/edges.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { digNeeds } from "../mechanics/course/words.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { cues } from "./beats.tsx";
import { climbComes } from "./climb.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { numbers } from "./numbers.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs } from "./grid.tsx";
import { rockComes } from "./offered.tsx";
import type { Shape } from "./shape.tsx";
import { GUARD_LINE } from "./shape.tsx";
import { cardRead } from "./reckon.ts";
import { voxel } from "./skin.tsx";
import { PLUS_CSS } from "./card.tsx";
import { TYPE_CSS } from "./typefaces.ts";
import { Descent, isGoneFromGate, lanternCss } from "./skin/theatre.tsx";
import { slice } from "./slice.tsx";
import { TURN_CSS, turn } from "./turns.ts";
import { ANSWERS_CSS } from "./answers.ts";
import { NO_CSS, watchNo } from "./no.ts";
import { blockCss } from "./blocks.ts";
import { goesOn, runSaid, stood, views } from "./views.tsx";
import { HARD_SAYS } from "../content/second.ts";
import { hardLine } from "./hard.ts";
import { cardFace, cardPicture, upgradesOf, why } from "./wiki.tsx";
import { boards } from "./lesson.ts";
import { meantBy } from "./meant.ts";
import { terms } from "../wiki/terms.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of. A test outside a build has no env, and reads delve's id, and the title from the manifest. */
const id = env["VITE_YARD_GAME"] ?? "delve";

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
  drawers: { deck: "Deck", map: "Map", draw: "Draw pile", discard: "Discard pile", stats: "This run" },
  // The plate's shield is Guard, as every screen of this game says it (T7 r4 fixer, 2026-12-09, LN37 (2)).
  block: { word: "Guard", line: "A hit takes Guard before it takes health." },
  keywords: {
    "Once a fight": "Once it activates, it is gone for the rest of the fight. It is back in your deck for the next.",
    "On loan": "Lay it, and it goes back to the King once the fight is won. The card laid after it gains a level for good, once for each card on loan.",
    Guard: GUARD_LINE,
    level: "Most cards' numbers grow with their level.",
    // A4 r2 integrator (2026-12-19, LN443, LN448; ask A3-keyword-words (2)): it said every Cairn lifts the cards to its
    // right, and Lamp Cairn, Standing Stone, Twin Cairn and Heaped Cairn count as a Cairn and lift nothing there. The card
    // named Cairn says its lift on its own face.
    Cairn: "A stack of stones that stays on its block. Some cards grow with the Cairns standing on the blocks. A card that says Cairn is one for them, and does only what its own words say. You find them among the rewards.",
    front: "The foe nearest you. Your hits strike it unless the card says otherwise.",
    // A3 r1 (LN159): when a card digs is said here, since every digger follows it (course/words.ts; ask T7-dig-words's condition kept).
    // A4 r2 (LN447, LN458): a fire after the seam is dug out is never lost. It lands on what stands next: the next ore
    // while the seam holds any, and with none left the card does what it does (work.ts `faceOf`: no face on a seam dug
    // out). Said here, the rule every digger follows, since Keld's Heirloom's face has no words to spare.
    seam: `The vein of ore in the last block. A card that digs, laid there, digs in place of what it does while the seam holds ore, if its level is high enough: ${digNeeds(COURSE_TUNING)}. With the seam dug out it does what its other words say, so a card that activates twice never wastes one. Digging makes noise.`,
    ore: "Spend ore at the forge between fights to raise cards.",
    // A3 r1 (LN159): "Noise 1." on a card is this keyword's form (the true-text judge's T1).
    noise: "Digging and some cards make noise. A card marked Noise and a number makes that much each time it activates, or when it says so. Each 3 noise stirs what sleeps in the rock by the seam, or wakes it.",
    // A3 r1 (LN159): the meadow's dark and its shy are said here, where every light's words show "lit", since a light's
    // face says only that it lights (course/words.ts; ask T7-lamp-words's condition kept).
    // A4 r2 integrator (2026-12-19, LN376, LN443; ask A3-keyword-words (4)): what the meadow's dark does to a foe in it
    // (rule light.fell), as the tuning's `fellDark` has it.
    lit: `In your light. You can see what a lit foe will do, and the dark doesn't help it. On the meadow, where the first act's fights are, only the front foe stands in your light${MEADOW_DARK[COURSE_TUNING.fellDark]}, and a night thing still in the dark when a light you set reaches it loses its next move.`,
    "night thing": "A nocturnal enemy, such as a wolf or a risen stone. Some cards only affect these enemies.",
    // A3 r1 (2026-12-12; the true-text judge's T1 to T3, LN159): a rule every card of a kind follows is the keyword's,
    // so each face holds its numbers in the words a card holds (`cards.words`).
    // As laid it says the block alone (course/words.ts `widen`), so the card that comes with it is said here.
    "+1 block": "For the rest of the fight there is one block more, and you draw one card more each turn.",
    "each turn": "It stays on its block for the rest of the fight and activates every turn.",
    Wall: "A wall keeps its block and takes the foes' hits after your Guard and before your health. It starts with its first number and gains the second each turn after that.",
    "stands up": "Broken, this wall keeps its block and takes no hit. It stands up again the next time it activates.",
    // A4 r2 (2026-12-18; LN449, LN456): what Temper counts is said here, in the game's own sentence (course/ops/edges.ts),
    // only where it counts fewer than every edge.
    // A4 r2 integrator (2026-12-19, LN443, LN448; ask A3-keyword-words (1)): it said "a card that hits", and Drive Home,
    // Swing and a dozen more hit and are no tool.
    tool: `A card that is a hand tool and hits, like a Pick, a Chisel or a Sledgehammer. Temper lifts tools, and an Anvil gives you one back higher.${((bar) => (bar === null ? "" : ` ${bar}.`))(edgeBarWords(COURSE_TUNING, starterTier(game)))}`,
  },
};

/** The notes a mouse opens are 17 px (2026-12-23, off a film). */
const NOTES_CSS = `@media (hover: hover) { .tip { --fs-sm: ${asText(17)}; } }\n`;

// The turns' dress, what answers the pointer and the size of a card's signs and notes stand with the document, for every page.
if (typeof document !== "undefined") {
  const dress = document.createElement("style");
  dress.dataset["turns"] = "";
  dress.textContent = TURN_CSS + ANSWERS_CSS + NOTES_CSS + NO_CSS;
  document.head.append(dress);
  // The built page's title is drawn in Node, where a document stands in for the sheets and nobody presses. Regression
  // (2026-12-23): this listened on a window there, and the built game opened on a bare waiting page.
  if (typeof window !== "undefined") watchNo();
}

/** The skin with the game's own rules: the letters', the blocks' look, and the lantern by the title's name. They are the skin's, for the page has its sheet before its script (2026-12-23: the title's buttons and their words moved by 2 px as it came). */
const dressed = { ...voxel, card: { ...voxel.card, ...cardRead }, sheet: TYPE_CSS + PLUS_CSS + blockCss() + lanternCss() };

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  // The game's terms (the YARD kit's design 2.1; wiki/terms.ts, the lane's registry): every sentence drawn marks them.
  words: { ...words, terms, hard: hardLine(game), starts: { hard: HARD_SAYS } },
  // The in-game wiki's parts and each card's upgrades (client/wiki.tsx).
  // `frame`: the wiki every game is to have, in this game's dress, which comes with it.
  wiki: { cardFace, cardPicture, meant: meantBy, why, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  upgradesOf: (face, m) => upgradesOf(face, m),
  boards,
  engine,
  // "Why did I lose?" (packages/lookback): the workers it is worked out in, made when a player presses it.
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  skin: { skins: [dressed], pick: () => dressed },
  art,
  // Every picture of it is drawn in code, so there is none to fetch. Left to look for one, the shell had each foe drawn in
  // every pose, at the title and again after every press (2026-12-23: a quarter of a second of the title standing still).
  nextPictures: () => [],
  glyphs,
  stopGlyphs: () => mapGlyphs(),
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
  // The chassis's observation inside its own: the shell reads off it where each page of the way back stands.
  sort: { observation: (o) => o.inner },
  // Its hand goes aside for a raised card by itself (hand.tsx).
  handMoves: { way: 0 },
  // A page that changes under his hand takes no press there at first (the shell's ui/settle.ts). Regression (a fresh
  // player, 2026-12-22): a keepsake taken, the cards came up where it had stood, and his next click took one unread.
  settleMs: 500,
  // A blow's number in blocks, over the wound, as large as the blow (2026-12-23, as asked).
  numbers,
  // Each page gives way to the next in the game's own way (turns.ts, whose sheet stands with the document).
  turn,
  // An act is a layer dug down from its top, on a kept run's page as on the map (grid.tsx).
  kept: { map: "down" },
  // What a page comes with and does not show the shell, for it is painted into a canvas: the act's map its rock, the run's
  // last page the shaft she climbs. Nothing of this game's is a file (`nextPictures`), so none is named.
  needs: (page, o, { model, box }) => {
    if (page === "ending") return climbComes();
    if (page !== "run" || o === null || box === null) return null;
    // From the title she sets out at the press, while the rock is painted, and not after it (views.tsx `whole`).
    isGoneFromGate();
    return rockComes(model, box);
  },
  runSaid,
  goesOn,
  stood,
  // The title's mine and Wren at its mouth, on a phone held upright: the scene is painted at any shape.
  cover: { scene: Descent, early: true },
});
