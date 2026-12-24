/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// The game as the shell takes it: its rules, its look, its pages, and which page the run is on. Its id, title and hook
// are the manifest's, which the build hands in.

import type { ActionKey, Beat, Gesture, MotionLevel, Route } from "../../../packages/shell/src/game.ts";
import { defineGame, namespaceOf } from "../../../packages/shell/src/game.ts";
import { WAY_BACK } from "../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { GROUP_NAMES, KINDS, WAY, words } from "../content/words.ts";
import { playOf } from "../fight/board.tsx";
import type { Fight } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { terms } from "../wiki/terms.ts";
import { art, stage } from "./art.tsx";
import type { Model, PageEvent, Shape } from "./engine.ts";
import { FIGHT, engine, losesRun } from "./engine.ts";
import { FightPage } from "./fight.tsx";
import { glyphs } from "./glyphs.tsx";
import { lesson } from "./lesson.ts";
import { audio } from "./music.ts";
import { DRAWER_KEYS, DeckDrawer, EndPage, EventPage, MapDrawer, MapPage, OfferPage, PickPage, RestPage, SeamPage, ShopPage, mapOf, pileOf } from "./pages.tsx";
import { faceOf, uidOf } from "./parts.tsx";
import { SettingsPage } from "./settings.tsx";
import { skins } from "./skin.tsx";
import { cueOf } from "./sound.ts";
import { NewRunPage, TitlePage } from "./title.tsx";

const env = import.meta.env as Readonly<Record<string, string | undefined>>;
const id = env["VITE_YARD_GAME"] ?? "ground";

function route({ obs, view }: Model): Route {
  const page = obs?.page;
  if (page === undefined || view === null) return { view: "run" };
  if ("ask" in page) return page.ask === "offer" ? { view: "reward" } : { view: "service", service: "pick" };
  return page.at === "chart" ? { view: "run" } : page.at === "fight" ? { view: "fight" } : page.at === "end" ? { view: "ending" } : page.at === "rest" ? { view: "rest" } : { view: "service", service: page.at };
}

const onPhone = (): boolean => globalThis.document?.querySelector?.('[data-region="app"][data-form="phone"]') != null;

/** What a hand does on the page for an action: a card dragged to its place, a pick out of the deck, a press. */
function gesture(at: string): Gesture {
  const play = at.startsWith(FIGHT) ? playOf(at.slice(FIGHT.length)) : null;
  if (play !== null) return { kind: "drag", from: `[data-card-uid="${uidOf(play.uid)}"]`, to: `[data-drop="${play.at}"]` };
  const press = `[data-action-key="${at}"]`;
  // On a phone the rungs of an end are laid out for a thumb by a press on its ladder (rungs.tsx).
  const lifts = /^lift:([01])=/.exec(at.startsWith(FIGHT) ? at.slice(FIGHT.length) : "");
  if (lifts !== null && onPhone()) return { kind: "click", at: press, via: [`[data-control="rungs-${lifts[1]}"]`] };
  if (at.startsWith("pick:")) return { kind: "click", at: press, via: [`[data-control="${TAKE_OUT.pick(uidOf(at.slice(5)))}"]`] };
  return { kind: "click", at: at === "back" ? `[data-control="${WAY_BACK}"]` : press };
}

/** How long a key that was taken is seen to go down before the page goes on. */
const SINKS_MS = 170;
const sinks = (e: PageEvent, level: MotionLevel = "light"): readonly Beat[] => (level !== "off" && ((e.e === "card" && e.what === "added") || e.e === "artifact") ? [{ beat: "hold", ms: SINKS_MS }] : []);

export default defineGame<Shape>({
  id,
  ns: namespaceOf(id),
  words: {
    title: env["VITE_YARD_TITLE"] ?? "Ground",
    hook: env["VITE_YARD_HOOK"] ?? null,
    drawers: { deck: "Deck", map: WAY.name, draw: "Draw pile", gone: "Discard pile" },
    keywords: {},
    terms,
    kinds: KINDS,
    hard: "Everybody wants it more.",
  },
  engine,
  fillsWindow: true,
  forms: ["desk", "phone"],
  skin: skins,
  glyphs,
  art,
  stage,
  audio,
  lesson,
  hooks: null,
  upgradesOf: ({ id: card, tier }) => (card === undefined || CARDS[card] === undefined ? null : words.more(card, tier ?? 0) ? [faceOf(card, (tier ?? 0) + 1)] : []),
  wiki: { cardFace: (card) => (CARDS[card] === undefined ? null : faceOf(card, 0)) },
  runSaid: (obs, end) => ((page) => ({ where: null, by: "at" in page && page.at === "fight" ? { name: GROUP_NAMES[page.group] ?? page.group, foe: null } : null }))((end?.before ?? obs).page),
  slice: {
    init: () => ({ up: null }),
    model: (i): Model => ({ obs: i.shown ?? i.obs, view: i.view, legal: new Set<string>(i.legal.map((l) => l.key)), local: i.local, shell: i.shell }),
    update: (_local, msg) => msg,
    onStep: () => ({ up: null }),
    cancel: (local) => (local.up === null ? null : { up: null }),
  },
  // The fight's moments stand as long as they say, and each asks for its sounds; everything else is there at once.
  cues: { panels: () => [], beats: (cue, at) => (cue.t === "event" ? [...cueOf(cue.event, at.before ?? null, at.level), ...sinks(cue.event, at.level)] : []) },
  // The one press that loses the run is asked once more, so a hand presses twice (fight.tsx `useLastPress`).
  gestures: (l, { page }) => ((g): Gesture => (l.key === `${FIGHT}end` && g.kind === "click" && "at" in page && page.at === "fight" && losesRun(page.fight as Fight) ? { ...g, via: [g.at] } : g))(gesture(l.key)),
  frames: { scripted: () => [], vocabulary: [], place: () => undefined },
  facts: { budgets: {}, truth: (o) => ({ health: o.health, gold: o.gold, deck: o.deck.length }), reach: [], pending: ({ page }) => ("ask" in page ? page.ask : null) },
  views: {
    title: TitlePage,
    newRun: NewRunPage,
    run: MapPage,
    fight: FightPage,
    reward: OfferPage,
    rest: RestPage,
    services: { pick: PickPage, shop: ShopPage, event: EventPage, seam: SeamPage },
    ending: EndPage,
    settings: SettingsPage,
    drawers: { deck: DeckDrawer, map: MapDrawer, draw: pileOf("draw"), gone: pileOf("gone") },
    wide: ["map"],
    route,
    layer: (m) => ((map) => ({ passed: [], open: [], ...(map === undefined ? {} : { map }) }))(mapOf(m)),
    over: () => null,
    stage: () => null,
    keys(e, m, send) {
      const drawer = DRAWER_KEYS[e.key.toLowerCase()];
      if (drawer !== undefined) {
        send({ kind: "drawer", open: drawer });
        return true;
      }
      if (e.key.toLowerCase() !== "e" || !m.legal.has(`${FIGHT}end`)) return false;
      send({ kind: "act", key: `${FIGHT}end` as ActionKey });
      return true;
    },
  },
});
