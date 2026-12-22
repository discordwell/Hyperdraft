/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import type { LogEntry } from "../../../packages/core/src/index.ts";
import { howFar, whatBeat } from "../../../packages/protocol/src/index.ts";
import { art, stage } from "./art.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { cues } from "./beats.tsx";
import { heard } from "./audio/cues.ts";
import { audio } from "./audio/index.ts";
import type { Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { endTurnKey } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { INTRO } from "./intro.ts";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { statusHelp, upgradesOf } from "./table.tsx";
import { viewsOf } from "./views.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;

const id = env["VITE_YARD_GAME"] ?? "mothlight";

export const clientWith = (dress: Dress | null): GameClient<Shape> => ({
  ...client,
  views: viewsOf(dress),
  ...(dress === null ? {} : { frame: dress.frame }),
});

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  fillsWindow: true,
  words: {
    intro: INTRO,
    title: env["VITE_YARD_TITLE"] ?? "Mothlight",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck" },
    keywords: {
      ...statusHelp,
      Block: "Absorbs damage before you lose health. Clears at the start of your turn.",
      Stays: "The card stays in your hand when your turn ends.",
      Burn: "A card that burns is out of this fight.",
      Burned: "Out of this fight, whatever burned them.",
      Firefly: "Costs 0. Deal 4 damage. Burns.",
      Fireflies: "Each costs 0. Deal 4 damage. Burns.",
      Shadow: "Cannot be played. Gone when the fight ends.",
      Soot: "Cannot be played. It stays in your deck.",
    },
    kinds: {
      attack: "Each hit benefits from Flame and can be changed by Exposed or Shaken.",
      skill: "After you play it, it goes to the discard pile unless it burns.",
      habit: "It stays in play and works until the fight ends.",
      junk: "Cannot be played. You can still burn it or put it back.",
    },
  },
  engine,
  skin: skins,
  art,
  glyphs,
  upgradesOf,
  slice,
  cues: heard(cues),
  stage,
  gestures: (l, obs) => {
    const a = l.action;
    if (a.t === "play") return { kind: "drag", from: `[data-card-uid="${a.card}"][data-card-zone="hand"]`, to: `[data-drop="${a.target === null ? "stage" : `e${a.target}`}"]` };
    if (a.t === "endTurn" && l.key === endTurnKey(obs.legal.map((x) => ({ key: x.key as never, action: x.action })))) return { kind: "click", at: '[data-control="end-turn"]' };
    const at = `[data-action-key="${l.key}"]`;
    if (a.t === "removeCard") return { kind: "click", at, via: ['[data-control="burn"]'] };
    // An answer that burns a card is asked for first, then the card.
    const [, answer] = a.t === "mech" ? (/^(\w+):\d+$/.exec(a.payload) ?? []) : [];
    return answer === undefined ? { kind: "click", at } : { kind: "click", at, via: [`[data-control="ask-${answer}"]`] };
  },
  frames,
  facts,
  audio,
  hooks: null,
  // What the browser remembers of a run (the shell's session/past.ts, 2026-12-22): the stops it made and what beat Pip.
  runSaid: (o, end) => ({ where: howFar(o, { one: "stop", many: "stops" }), by: end === null ? null : whatBeat(end.shown as readonly LogEntry[], end.before) }),
  // The title's coast, and Pip, on a phone held upright.
  cover: { ground: "title", figure: "hero" },
};

export default defineGame<Shape>(clientWith(DRESS));
