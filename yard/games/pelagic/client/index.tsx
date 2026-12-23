/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Pelagic's client: the shell (packages/shell/src/game.ts) over the chassis with the game's pack, wired from what each
// file of the client exports (the table at the end of shape.tsx; T7 r1, the architect's plan,
// run/results/T7/r1/p0/architect.md). The shell's build reaches this module as `virtual:yard-game`. Its id, title and
// hook are the manifest's, which the build hands in (packages/shell/vite.config.ts); a test outside a build reads them
// from the manifest itself, so both say the same.
//
// 2026-12-19, LN2064d: the title says the hook alone, "You are an octopus fighting your way down to a dead whale."
// (the first sentence of game.json's `hook`; the shelf shows the manifest's line whole, which goes on to say how it is
// played), with no second sentence listing the gang, the hunters and the eggs. The shell's title page draws the title
// and this one sentence; the intro's screens (intro.ts) say the rest.
//
// Drawn for the desk and for a phone held on its side (`forms`; LN2009): every view, the stage and the layouts branch on
// `box.form`. No dress (dress.tsx), no game hooks. Its sound is
// audio/play.ts's, told where the run stands by audio.ts.
//
// The shell's keywords, explanations and in-game wiki (LN2092, LN2094; T7 r2): the game's terms
// (`GameWords.terms`, its wiki/terms.ts, the gameplay lane's and read unchanged, LN2087) with its things' names read
// first, so a term's word inside a card's or a foe's name is not marked; a card's face for the wiki's pages
// (`wiki.cardFace`); and each card's practised face (`upgradesOf`). No popout or wiki page of the game's own, and no
// handler of the game's own takes a right click.

import type { CardView } from "../../../packages/core/src/index.ts";
import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import manifest from "../game.json" with { type: "json" };
import { pelagicAudio } from "../audio/play.ts";
import { art, stage } from "./art.tsx";
import { bedAt, heldOf } from "./audio.ts";
import { cues } from "./beats.tsx";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { faceOf, printedFaceOf, upgradesOf } from "./cards.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { tutorial } from "./guide.tsx";
import { INTRO } from "./intro.ts";
import type { Shape } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { turn } from "./turns.ts";
import { viewsOf } from "./views.tsx";
import { GAME_WORDS } from "./words.ts";
import { terms } from "../wiki/terms.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the manifest's. */
const id = env["VITE_YARD_GAME"] ?? manifest.id;

/** Every word the shell draws for the game: the manifest's title and hook, the intro, the credits, and words.ts's. */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? manifest.title,
  hook: (env["VITE_YARD_HOOK"] ?? manifest.hook).split(/(?<=[.!?]) /)[0]!,
  ...GAME_WORDS,
  credits: CREDITS,
  terms: { ...terms, names: thingNames(game) },
};

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  words,
  engine,
  skin: skins,
  art,
  glyphs,
  slice,
  cues,
  stage,
  gestures,
  frames,
  facts,
  audio: pelagicAudio<Shape>({ at: bedAt(game), held: heldOf }),
  hooks: null,
  tutorial,
  forms: ["desk", "phone"],
  fillsWindow: true,
  turn,
  wiki: { cardFace: (card) => printedFaceOf(card, 0) },
  upgradesOf,
  // A look at her deck is the shell's shared panel in the game's faces (the owner, 2026-12-21: "we should have common code
  // for "show the next X cards and let you sort them""): Pelagic says only where the cards she does not take go. Its own
  // panel, which stood under the shell's, is gone.
  sort: { face: (c) => faceOf(c as unknown as CardView, c.uid), letGo: (o) => (mechOf(o)?.fall.look?.letGo === "spent" ? { word: "SPENT", marked: "IN THE SPENT PILE", place: "your spent pile" } : { word: "BOTTOM", marked: "AT THE BOTTOM", place: "the bottom of your deck" }) },
};

/**
 * The client with its pages dressed as `dress` says (dress.tsx): the views drawn in its window and under its bar, and the
 * window handed to the shell (`GameClient.frame`). Pelagic's dress is none, so it has no frame.
 */
export const clientWith = (dress: Dress | null): GameClient<Shape> => ({
  ...client,
  views: viewsOf(dress),
  ...(dress === null ? {} : { frame: dress.frame }),
});

export default defineGame<Shape>(clientWith(DRESS));
