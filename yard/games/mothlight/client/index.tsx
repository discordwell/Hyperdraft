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

const READ_FIRST: ReadonlySet<string> = new Set(["takeCard", "takeRelic", "buyCard", "buyRelic", "removeCard", "upgrade", "travel"]);
const onPhone = (): boolean => globalThis.document?.querySelector?.('[data-region="app"][data-form="phone"]') != null;

const client: Omit<GameClient<Shape>, "views" | "frame"> = {
  id,
  ns: namespaceOf(id),
  fillsWindow: true,
  forms: ["desk", "phone"],
  bleeds: true,
  words: {
    intro: INTRO,
    title: env["VITE_YARD_TITLE"] ?? "Mothlight",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck" },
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
    // An answer that burns a card is asked for first, then the card.
    const [, burning] = a.t === "mech" ? (/^(\w+):\d+$/.exec(a.payload) ?? []) : [];
    const asks = a.t === "removeCard" ? ["burn"] : burning !== undefined ? [`ask-${burning}`] : [];
    const first = asks.map((c) => `[data-control="${c}"]`);
    // On a phone a card asked for is lifted first, and then goes at the page's own button.
    if (a.t === "chooseCard") return { kind: "click", at, via: [`[data-card-uid="${a.card}"][data-card-zone="hand"]`] };
    // On a phone what is offered is read before it is taken: a tap on it brings the button that takes it (phone/sheet.tsx).
    if (onPhone() && (READ_FIRST.has(a.t) || a.t === "mech")) return { kind: "click", at, via: [...(burning === undefined ? [] : [`[data-opens="ask-${burning}"]`]), ...first, `[data-opens="${l.key}"]`] };
    return first.length === 0 ? { kind: "click", at } : { kind: "click", at, via: first };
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
