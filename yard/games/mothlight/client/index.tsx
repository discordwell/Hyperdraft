/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />

import { later } from "../../../packages/shell/src/app/later.ts";
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import type { LogEntry } from "../../../packages/core/src/index.ts";
import { howFar, whatBeat } from "../../../packages/protocol/src/index.ts";
import { art, stage } from "./art.tsx";
import type { Dress } from "./dress.tsx";
import { DRESS } from "./dress.tsx";
import { cues } from "./beats.tsx";
import { foes } from "./cast.ts";
import { heard } from "./audio/cues.ts";
import { audio } from "./audio/index.ts";
import type { Shape } from "./engine.tsx";
import { engine } from "./engine.tsx";
import { facts, frames } from "./facts.tsx";
import { endTurnKey } from "./fight.tsx";
import { STOP_GLYPHS, glyphs } from "./glyphs.tsx";
import { lesson } from "./lesson/waters.ts";
import { askForLight } from "./light-trial.ts";
import { PILE_NAMES } from "./pages/deck.tsx";
import { installPress } from "./press.ts";
import { STORY } from "./story.tsx";
import { skins } from "./skin.tsx";
import { slice } from "./slice.tsx";
import { meantBy, upgradesOf } from "./table.tsx";
import { viewsOf } from "./views.tsx";
import { BLOCK, KINDS, cardFace, thingPage, why } from "./wiki.tsx";
import { terms } from "../wiki/terms.ts";

installPress();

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
  // Sail, the chart's Back and a card's last choice each stood where End turn comes up under a second tap.
  settleMs: { phone: 600 },
  // A card played draws in to a light and goes to its pile by the game's own hand (flight.tsx).
  handMoves: { plays: 0 },
  // The game turns its own pages (turning.ts, story.tsx). What lies over a page comes and goes as in every game.
  turn: (from, to) => (/^(drawer|over):/.test(from) || /^(drawer|over):/.test(to) ? undefined : null),
  words: {
    intro: STORY,
    title: env["VITE_YARD_TITLE"] ?? "Mothlight",
    hook: env["VITE_YARD_HOOK"] ?? null,
    // 2026-12-27: what the last fight's page says as the beacon lights, before any other opens. A lost run's next page is the same sea, and says "Your light went out." over it.
    over: { won: "You lit the last beacon.", lost: null },
    drawers: { deck: "Deck", map: "The map", ...PILE_NAMES, piles: "Your piles" },
    // Every rule word and its page (../wiki/terms.ts): the terms mark each sentence, so no keyword is said apart.
    terms,
    keywords: {},
    kinds: KINDS,
    hard: "Stronger foes, less healing, and a card in your deck that can't be played.",
    block: BLOCK,
  },
  wiki: { cardFace, thingPage, why, meant: meantBy, foes, frame: later(async () => (await import("./skin-wiki.tsx")).DRESS) },
  lesson,
  engine,
  // The way back has a line for each fight and stop, behind the sign it has on the chart.
  stopGlyphs: () => STOP_GLYPHS,
  skin: skins,
  art,
  glyphs,
  upgradesOf,
  better: "own",
  slice,
  cues: heard(cues),
  stage,
  gestures: (l, obs) => {
    const a = l.action;
    if (a.t === "play") return { kind: "drag", from: `[data-card-uid="${a.card}"][data-card-zone="hand"]`, to: `[data-drop="${a.target === null ? "stage" : `e${a.target}`}"]` };
    if (a.t === "endTurn" && l.key === endTurnKey(obs.legal.map((x) => ({ key: x.key as never, action: x.action })))) return { kind: "click", at: '[data-control="end-turn"]' };
    const at = `[data-action-key="${l.key}"]`;
    if (a.t === "mech" && obs.screen.view === "encounter") return { kind: "click", at };
    // An answer that burns a card is asked for first, then the card.
    const [, burning] = a.t === "mech" ? (/^(\w+):\d+$/.exec(a.payload) ?? []) : [];
    const asks = a.t === "removeCard" ? ["burn"] : burning !== undefined ? [`ask-${burning}`] : [];
    const first = asks.map((c) => `[data-control="${c}"]`);
    // On a phone a card asked for is lifted first, and then goes at the page's own button.
    if (a.t === "chooseCard") return { kind: "click", at, via: [`[data-card-uid="${a.card}"][data-card-zone="hand"]`] };
    // On a phone what is offered is read before it is taken: a tap on it brings the button that takes it (phone/sheet.tsx).
    if (onPhone() && (READ_FIRST.has(a.t) || a.t === "mech" || (a.t === "offDuty" && a.what === "rest"))) return { kind: "click", at, via: [...(burning === undefined ? [] : [`[data-opens="ask-${burning}"]`]), ...first, `[data-opens="${l.key}"]`] };
    return first.length === 0 ? { kind: "click", at } : { kind: "click", at, via: first };
  },
  frames,
  facts,
  audio,
  hooks: null,
  lookback: () => new Worker(new URL("./lookback.worker.ts", import.meta.url), { type: "module" }),
  // What the browser remembers of a run (the shell's session/past.ts, 2026-12-22): the stops it made and what beat Pip.
  runSaid: (o, end) => ({ where: howFar(o, { one: "stop", many: "stops" }), by: end === null ? null : whatBeat(end.shown as readonly LogEntry[], end.before) }),
  // The title's coast, and Pip, on a phone held upright.
  cover: { ground: "title", figure: "hero" },
};

askForLight();
export default defineGame<Shape>(clientWith(DRESS));
