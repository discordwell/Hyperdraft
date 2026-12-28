/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's client: the game drawn by the shell, from the client template (harness/scaffold/client), with the
// game's own engine, beats, pages, art and facts (the contract: shape.tsx; the architect's contract.md). The shell's
// build reaches this module as `virtual:yard-game`; its id, title and hook are the manifest's, which the build hands in.
//
// 2026-12-14, LN311 and LN313 (the owner: "The official title and the title that you show can be "Last Train.""): the
// title the game shows is Last Train, the manifest's; the title page draws it as its logo (title.tsx).
//
// No dress: the fight stands on the whole page under a plain bar, so `frame` is not given. Its sound is
// the shell's nine sounds over one track (audio.ts).
// The stage table's `renderer` slot is art.tsx's, left open for the volumetric Theatre (LN328, LN368): the 2D stage and
// the painted poses are the fallback the screen checks read.

import { createElement } from "react";
import type { GameClient, SkinSet } from "../../../packages/shell/src/game.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { RAIL_ROW, TITLE_ENGINE, TITLE_PLACE, art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { cues } from "./beats.tsx";
import { heardIn } from "./heard.ts";
import { CREDITS } from "./credits.ts";
import { engine, tutorialBegins } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { gestures } from "./gestures.tsx";
import { stamps } from "./gains.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs } from "./chart.tsx";
import { hardLine } from "./hard.ts";
import { INTRO } from "./intro.ts";
import { needs, nextPictures } from "./next.ts";
import { Opening } from "./opening.tsx";
import { goesOn, runSaid } from "./ran.ts";
import { sent } from "./sent.ts";
import { numbers } from "./numbers.tsx";
import type { Shape } from "./shape.tsx";
import { nightLine } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { BILL } from "./road.tsx";
import { BillOn } from "./marks.tsx";
import { cardParts } from "./sides.ts";
import { meantBy } from "./table.tsx";
import { TicketFace } from "./ticket.tsx";
import { turn } from "./turn.tsx";
import { views } from "./views.tsx";
import { cardFace, foeSigns, pageDrawn, thingPage, upgradesFor, why } from "./wiki.tsx";
import { BLOCK_WORDS, KINDS } from "./words.tsx";
import { terms } from "../wiki/terms.ts";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the game's own id. */
const id = env["VITE_YARD_GAME"] ?? "last-train";

/** The skin with a card drawn as a ticket, and with what is pinned on a card, which the game's own art draws (skin.tsx stands under the art). */
const worn = { ...nightLine, card: { sides: cardParts, whole: TicketFace, pinned: (what: string, h: number) => (what === BILL ? createElement(BillOn, { h, tips: false }) : null) } };
const skin: SkinSet = { skins: [worn], pick: () => worn };

export const client: GameClient<Shape> = {
  id,
  ns: namespaceOf(id),
  words: {
    intro: { ...INTRO, draw: (drawn) => createElement(Opening, { ...drawn, screens: INTRO.screens! }) },
    title: env["VITE_YARD_TITLE"] ?? "Last Train",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck", map: "Map" },
    // The game's terms mark every rules sentence and open their pages (../wiki/terms.ts), so no keyword is said apart.
    terms,
    keywords: {},
    block: BLOCK_WORDS,
    kinds: KINDS,
    credits: CREDITS,
    hard: hardLine(game.content.economy, game.content.cards[game.content.hardJunk] !== undefined),
    regular: "Easier fights, good for a first run.",
    // 2026-12-27: what the last fight's page says before any other opens. The opening ends on "And then you stole a train.", and this is the end of that sentence.
    over: { won: "You got away with it.", lost: "You lost the train." },
  },
  engine,
  skin,
  art,
  glyphs,
  stopGlyphs: () => mapGlyphs(),
  // Her train goes to the left on every map.
  kept: { map: "back" },
  views,
  // A dog is hardly larger than a card: the blow, his face and the number are seen clear of it.
  handMoves: { strikes: "short" },
  turn,
  slice,
  cues: heardIn(cues),
  stage,
  numbers,
  stamps,
  gestures,
  // 2026-12-24, the owner: "as well as a tutorial that you can click on": the first fight with its lesson (lesson.ts), and a way
  // out of it on its page at every moment (fight.tsx).
  guided: { begins: () => tutorialBegins(), own: true },
  frames,
  facts,
  audio,
  // `frame`: the wiki every game is to have, in Last Train's dress, which comes with it.
  wiki: { cardFace, foeSigns, meant: meantBy, why, thingPage, page: pageDrawn, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  upgradesOf: (face) => upgradesFor(face),
  hooks: null,
  nextPictures,
  needs,
  sent,
  // Drawn on a desk's box and on a phone's held sideways (the YARD kit, last-train-phone, 2026-12-19): each view, the
  // stage and the layout functions branch on `box.form` (phone/).
  forms: ["desk", "phone"],
  // A second tap of one place landed on what the page had put there since: SKIP, LEAVE and CONTINUE after END TURN.
  settleMs: { phone: 600 },
  // His window is 1728 by 934 (the owner's brief, 2026-12-22): every page fills it.
  fillsWindow: true,
  // The shared look at the draw pile (the shell's ui/Sort.tsx) reads the pack's observation, which this game's wraps.
  sort: { observation: (o) => o.inner },
  runSaid,
  goesOn,
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  // The page of a phone held upright: the engine on the line at dusk.
  cover: { ground: TITLE_PLACE, figure: TITLE_ENGINE, stands: RAIL_ROW },
};

export default defineGame<Shape>(client);
