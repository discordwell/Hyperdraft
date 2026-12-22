/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { art, stage } from "./art.tsx";
import { audio } from "./audio.ts";
import { CREDITS } from "./credits.ts";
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
import { statusHelp } from "./table.tsx";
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
  words: {
    intro: INTRO,
    title: env["VITE_YARD_TITLE"] ?? "Mothlight",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck", map: "Map" },
    keywords: {
      ...statusHelp,
      Block: "Absorbs damage before you lose health. Clears at the start of your turn.",
      Pocket: "Keep this card in your hand when your turn ends.",
      Exhaust: "Set the card aside for the rest of this fight.",
      Exhausted: "Set aside until the fight ends.",
    },
    kinds: {
      attack: "Each hit benefits from Flame and can be changed by Exposed or Shaken.",
      skill: "After you play it, it goes to the discard pile unless it exhausts.",
      habit: "Stays in play for the rest of this fight.",
      junk: "Cannot be played. You can still choose it to put back or exhaust.",
    },
    credits: CREDITS,
  },
  engine,
  skin: skins,
  art,
  glyphs,
  slice,
  cues: heard(cues),
  stage,
  gestures: (l, obs) => {
    const a = l.action;
    if (a.t === "play") return { kind: "drag", from: `[data-card-uid="${a.card}"][data-card-zone="hand"]`, to: `[data-drop="${a.target === null ? "stage" : `e${a.target}`}"]` };
    if (a.t === "endTurn" && l.key === endTurnKey(obs.legal.map((x) => ({ key: x.key as never, action: x.action })))) return { kind: "click", at: '[data-control="end-turn"]' };
    return { kind: "click", at: `[data-action-key="${l.key}"]` };
  },
  frames,
  facts,
  audio,
  hooks: null,
};

export default defineGame<Shape>(clientWith(DRESS));
