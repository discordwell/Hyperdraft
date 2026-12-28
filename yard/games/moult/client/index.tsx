/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The client template (docs/yard/harness/X5-shell.md section 3): a game drawn by the shell, on the harness's chassis,
// with the game's pack (../content/index.ts). A game's T7 copies this folder to yard/games/<id>/client/ and names
// `yard/games/<id>/client/index.tsx` as its manifest's `client`; every path here reaches the same files from there.
// The shell's build reaches this module as `virtual:yard-game`. Its id, title and hook are the manifest's, which the
// build hands in (packages/shell/vite.config.ts), so the copy needs no edit.

import type { LogEntry } from "../../../packages/core/src/index.ts";
import { signs } from "./signs/key.ts";
import { howFar, whatBeat } from "../../../packages/protocol/src/index.ts";
import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { art, stage } from "./art.tsx";
import { cues } from "./beats.tsx";
import { CREDITS } from "./credits.ts";
import type { Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { endTurnKey } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { mapGlyphs } from "./grid.tsx";
import { hardLine } from "./hard.ts";
import { startOf, withLesson } from "./lesson/engine.ts";
import { game } from "../content/index.ts";
import { audio, heard } from "./audio.ts";
import { Worker } from "./audio/thread.ts";
import { GIVE } from "./stage/Give.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { INTRO } from "./intro.ts";
import { installLook } from "./look.ts";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { pileOf, seeBetter } from "./pages/deck.tsx";
import { installArrows } from "./pages/arrows.ts";
import { installTabKeys } from "./pages/tabkeys.ts";
import { Upright } from "./pages/figures.tsx";
import { withFeats } from "./pages/feats.ts";
import { turn } from "./pages/leaf.ts";
import { withMore } from "./pages/more.ts";
import { tileOf, views } from "./views.tsx";
import { cardFace, termsNow, upgradesOf } from "./pack.tsx";
import { SHELL_SAYS, faceOf, meantBy } from "./table.tsx";

installLook();
installArrows();
installTabKeys();

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
/** The game the build is of; a test outside a build reads the template's own name. */
const id = env["VITE_YARD_GAME"] ?? "scaffold";

const taught = withLesson(withMore(engine));

const client: GameClient<Shape> = {
  id,
  ns: namespaceOf(id),
  // "Why did I lose?" (pages/why.tsx): the lost fight played again on this device, in workers of its own.
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  words: {
    // The run's introduction (L109), in intro.ts: the game's story stage writes it; the intro question reads it.
    intro: INTRO,
    title: env["VITE_YARD_TITLE"] ?? "Scaffold",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck", map: "Map", relics: "Relics", draw: "Draw pile", discard: "Discard pile" },
    keywords: {},
    block: { word: "Shell", line: SHELL_SAYS },
    get terms() { return termsNow().terms; },
    // What each kind of card means, its kind tag's tooltip (ask T7-kind-tip): never the card's name again.
    kinds: { attack: "Played to hit a foe.", skill: "Played for what it does, then discarded.", habit: "Stays in play once played, for the rest of the fight.", junk: "Takes a place in your hand and cannot be played." },
    // What the game takes from elsewhere (credits.ts): the shell's credits page, reached from the title and the settings.
    credits: CREDITS,
    // What Hard does, from the pack's economy (hard.ts), on the title and where Hard is pointed at.
    hard: hardLine(game.content.economy),
    starts: { regular: "Easier fights. Good for a first run.", hard: hardLine(game.content.economy) },
    // 2026-12-27: what the last fight's page says before any other opens.
    over: { won: "Dame Gunnora Tull is back.", lost: "Dame Gunnora Tull is dead." },
  },
  engine: taught,
  // The Tutorial: the lesson's six steps, whose words and buttons are on the game's own slip (lesson/Lesson.tsx).
  guided: { own: true, begins: () => taught.starts![startOf(1)]!(0) },
  views,
  // The page is as wide as the window (drawn for 1728 by 934): no plain band at its sides.
  fillsWindow: true,
  // What a slip lies over is not seen beside it (fight.tsx), so nothing makes way for it.
  handMoves: { way: 0 },
  forms: ["desk", "phone"],
  turn,
  // What a phone held upright shows until it is turned.
  cover: { scene: Upright, early: true },
  upgradesOf,
  better: "own",
  // `signs`: for the key of our own wiki (wiki/index.ts), which no other part of the shell asks for.
  wiki: { cardFace, meant: meantBy, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS), ...{ signs } },
  sort: { face: (c) => faceOf(c as never) },
  skin: skins,
  art,
  glyphs,
  stopGlyphs: () => mapGlyphs(),
  slice: withFeats(slice),
  cues: heard(cues),
  stage,
  // A card is dragged onto its target, or onto the stage where it has none (a deliberate drop: no press or touch alone
  // plays a card); END TURN and every other action clicked.
  gestures: (l, obs) => {
    const a = l.action;
    if (a.t === "play") return { kind: "drag", from: `[data-card-uid="${a.card}"]`, to: a.target === null ? '[data-drop="stage"]' : `[data-drop="e${a.target}"]` };
    if (a.t === "endTurn" && l.key === endTurnKey(obs.legal.map((x) => ({ key: x.key as never, action: x.action })))) return { kind: "click", at: '[data-control="end-turn"]' };
    // Cards asked for out of the hand are marked there, and one button gives them.
    if (a.t === "chooseCard") return { kind: "steps", steps: [{ kind: "click", at: `[data-hand-card="${a.card}"]` }, { kind: "click", at: GIVE }] };
    if (a.t === "doneChoosing") return { kind: "click", at: GIVE };
    // The deck opens on its own button, and the card is picked before it is taken.
    // Copies stand as one there.
    if (a.t === "removeCard") {
      const uid = pileOf(obs.run.deck, a.card as unknown as number);
      const key = obs.legal.find((x) => x.action.t === "removeCard" && (x.action.card as unknown) === uid)?.key ?? l.key;
      return { kind: "click", at: `[data-action-key="${key}"]`, via: [TAKE_OUT.open, TAKE_OUT.pick(uid)].map((c) => `[data-control="${c}"]`) };
    }
    // Like cards stand as one tile, and it is laid beside what it becomes first.
    if (a.t === "upgrade" && obs.screen.view === "study") {
      const uid = tileOf(obs.screen.upgrades, a.card as unknown as number);
      return { kind: "click", at: `[data-action-key="upgrade:${uid}"]`, via: [`[data-control="${seeBetter(uid)}"]`] };
    }
    // On a phone one of the goods is looked at before it can be bought.
    return { kind: "click", at: `[data-action-key="${l.key}"]`, ...(obs.screen.view === "fence" ? { via: [`[data-see="${l.key}"]`] } : {}) };
  },
  frames,
  facts,
  audio,
  hooks: null,
  // Where a run stands and what beat her, for the ending and the marks of the last runs.
  runSaid: (o, end) => ({ where: howFar(o, { one: "stop", many: "stops" }), by: end === null ? null : whatBeat(end.shown as readonly LogEntry[], end.before) }),
};

export default defineGame<Shape>(client);
