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
// (`wiki.cardFace`), its front and its signs (lore.tsx); and each card's practised face (`upgradesOf`). No popout of the game's
// own, and no handler of the game's own takes a right click.

import type { GameClient, GameWords } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { thingNames } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import manifest from "../game.json" with { type: "json" };
import { pelagicAudio } from "../audio/play.ts";
import { art, stage } from "./art.tsx";
import { bedAt, heldOf } from "./audio.ts";
import { CREDITS } from "./credits.ts";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { printedFaceOf, upgradesOf } from "./cards.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs } from "./grid.tsx";
import { INTRO } from "./intro.ts";
import { cues, meantBy } from "./later.tsx";
import { lesson } from "./lesson/waters.ts";
import { lore } from "./lore.tsx";
import { pageNamed } from "./named.ts";
import { STAYED, goesOn, runSaid } from "./run-said.ts";
import type { Shape } from "./shape.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { UprightMaren } from "./title.tsx";
import { turn } from "./turns.ts";
import { viewsOf } from "./views.tsx";
import { GAME_WORDS } from "./words.ts";
import { terms } from "../wiki/terms.ts";
import { stoodAt } from "../../../packages/shell/src/session/stood.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the manifest's. */
const id = env["VITE_YARD_GAME"] ?? manifest.id;

/** Every word the shell draws for the game: the manifest's title and hook, the intro, the credits, and words.ts's. */
export const words: GameWords = {
  intro: INTRO,
  title: env["VITE_YARD_TITLE"] ?? manifest.title,
  hook: (env["VITE_YARD_HOOK"] ?? manifest.hook).split(/(?<=[.!?]) /)[0]!,
  // 2026-12-27: a won run goes on in a picture without a word (ended.tsx), so the fight's own page says it first. What beat her the last page says, in the same water.
  over: { won: "The whale is yours.", lost: null },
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
  stopGlyphs: () => mapGlyphs(),
  kept: { map: "down", out: { says: STAYED, of: (obs) => (obs.deck?.cards ?? []).flatMap((c) => (c.home ? [c.uid] : [])) } },
  // The map's "Rest" is no place in a sentence: "The rest: before you chose" is what is left over.
  stood: (obs) => {
    const s = stoodAt({ sort: "own", stopGlyphs: mapGlyphs }, obs);
    return s !== null && "stop" in s && s.stop === "the rest" ? { ...s, stop: "the den" } : s;
  },
  slice,
  cues,
  stage,
  gestures,
  frames,
  facts,
  audio: pelagicAudio<Shape>({ at: bedAt(game), held: heldOf }),
  hooks: null,
  lesson,
  forms: ["desk", "phone"],
  cover: { scene: UprightMaren, early: true },
  fillsWindow: true,
  turn,
  runSaid,
  goesOn,
  wiki: { cardFace: (card) => printedFaceOf(card, 0), meant: meantBy, thingPage: pageNamed, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS), ...lore },
  upgradesOf,
  better: "own",
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  // A look at her deck is drawn in the water by the game's own page (looking.tsx).
  sort: "own",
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
